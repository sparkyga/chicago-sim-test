import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import type { V3 } from '../halls/form';
import { G, GLASS, HOUSE } from './glass';
import { F, PORCH, porch, WING } from './plan';
import { run, Skin } from './skin';

/** The way in, after photos of the last fifteen years: a pavilion with eight sides and a white tent of glass, a dark green skirt with the name on it, aluminium
 *  doors in two pairs, and a flat wing of rough golden stone on either side. */
const GREEN = 0x2c5443, DARK = 0x1f3b30, SEAM = 0x3a6552, ALU = 0xb3bcc1, STEEL = 0x8f989c, STONE = 0xa9824f, CAP = 0x7fbfa5, PALE = 0xcfd8d2;
type P2 = [number, number];
const at = (p: P2, y: number): V3 => [p[0], y, p[1]], mix = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** Doors: height, width of a leaf, and where the four leaves hang. */
export const DOOR = { h: 2.1, w: 0.92, hinges: [[-1.98, 1], [-0.13, -1], [0.13, 1], [1.98, -1]] as P2[], z: PORCH.z + PORCH.b };

/** Tent roof, walls and skirt of the pavilion. `S` is the glass with its steel, `D` everything that stands in the weather. */
export function pavilion(S: Skin, D: Shape) {
  const O = porch(), E = porch(0.22), L = porch(0.74), T = S.steel, { eave, tip, skirt, z } = PORCH, top: V3 = [0, tip, z];
  S.core = [0, 9, z];
  for (let i = 0; i < 8; i++) {
    const a = E[i], b = E[(i + 1) % 8], n = i % 2 ? 4 : 8;
    // Seven bars on the wide sides; they run together at the tip.
    const rows = [0, 0.16, 0.32, 0.48, 0.64, 0.8, 1].map((k) => run(at(a, eave), at(b, eave), n).map((p): V3 => [p[0] + (top[0] - p[0]) * k, eave - 0.06 + (tip - eave + 0.06) * k, p[2] + (top[2] - p[2]) * k]));
    S.field(rows, { milk: 2, ribs: () => false, shadow: false });
    S.rib(rows[0][0], rows[6][0], 0.055, false, 0xe3ebe6);
    // Gutter.
    if (i === 7 || i < 2) D.beam(at(a, eave - 0.03), at(b, eave - 0.03), 0.13, 0x74a08c, G.PAINT);
  }
  // A small copper pyramid on the tip.
  D.cyl(0, z, tip - 0.42, tip - 0.30, 0.52, 0.42, 8, CAP, G.PAINT, false); D.cyl(0, z, tip - 0.30, tip + 0.34, 0.42, 0.005, 8, CAP, G.PAINT, false);
  // Between the tent and the wings, over the last corners of the lobby.
  for (const s of [1, -1]) T.box(s * 3.35, eave - 0.03, 17.9, 1.2, 0.05, 1.4, PALE, G.PAINT);
  // The skirt: canvas green, with seams, and a straight hem that carries the name.
  const hem = skirt + 0.17, H = porch(0.70), U = (i: number, k: number): V3 => at(mix(E[i], E[(i + 1) % 8], k), eave - 0.08), V = (i: number, k: number): V3 => at(mix(H[i], H[(i + 1) % 8], k), hem), W = (i: number, k: number): V3 => at(mix(L[i], L[(i + 1) % 8], k), skirt);
  for (const [i, k0, k1, n] of [[7, 0, 1, 3], [0, 0, 1, 6], [1, 0, 1, 3]]) {
    D.quad(V(i, k0), V(i, k1), U(i, k1), U(i, k0), GREEN, G.PAINT); D.quad(W(i, k0), W(i, k1), V(i, k1), V(i, k0), GREEN, G.PAINT);
    D.quad(at(O[i], skirt + 0.02), at(O[(i + 1) % 8], skirt + 0.02), W(i, k1), W(i, k0), 0x3d4a44, G.PAINT);
    for (let j = 0; j <= n; j++) D.beam(V(i, j / n), U(i, j / n), 0.022, SEAM, G.PAINT);
  }
  // Its ends close against the stone wings.
  for (const s of [1, -1]) { const i = s > 0 ? 2 : 7, u = E[i], v = H[i], w = L[i], q = (p: P2, y: number, back: boolean): V3 => [p[0], y, back ? WING.z1 - 0.05 : p[1]]; const f = (a: V3, b: V3, c: V3, d: V3) => { if (s > 0) D.quad(a, b, c, d, GREEN, G.PAINT); else D.quad(b, a, d, c, GREEN, G.PAINT); }; f(q(v, hem, false), q(v, hem, true), q(u, eave - 0.08, true), q(u, eave - 0.08, false)); f(q(w, skirt, false), q(w, skirt, true), q(v, hem, true), q(v, hem, false)); }
  // Wall over doors and windows, behind the skirt.
  const head = F + DOOR.h + 0.1;
  for (const i of [7, 0, 1]) { const a = O[i], b = O[(i + 1) % 8]; D.quad(at(a, head), at(b, head), at(b, eave - 0.05), at(a, eave - 0.05), DARK, G.PAINT); T.quad(at(b, head), at(a, head), at(a, eave), at(b, eave), PALE, G.PAINT); }
  // Slanted sides: a stone parapet and a window of six panes, and a stone pier at the wing.
  for (const s of [1, -1]) {
    const A: P2 = [s * PORCH.a, PORCH.z + PORCH.b], B: P2 = [s * PORCH.b, PORCH.z + PORCH.a], q = Math.SQRT1_2, P = (k: number, d: number): P2 => { const m = mix(A, B, k); return [m[0] + s * q * d, m[1] + q * d]; }, face = (k0: number, k1: number, d: number, y0: number, y1: number, h: number, code: number, X: Shape = D) => { const a = at(P(k0, d), y0), b = at(P(k1, d), y0), c = at(P(k1, d), y1), e = at(P(k0, d), y1); if ((s > 0) === d >= 0) X.quad(a, b, c, e, h, code); else X.quad(b, a, e, c, h, code); };
    face(0, 1.06, 0, 4.6, F + 0.86, STONE, G.RUBBLE); face(0, 1, -0.3, F - 0.1, F + 0.86, STONE, G.RUBBLE); face(0.80, 1.06, 0, F + 0.86, head, STONE, G.RUBBLE); face(0.80, 1, -0.3, F + 0.86, head, STONE, G.RUBBLE);
    D.beam(at(P(-0.02, -0.12), F + 0.89), at(P(1, -0.12), F + 0.89), 0.075, 0xc9b48c, G.PAINT); { const a = P(0, 0.06), b = P(0.82, 0.06), c = P(0.82, -0.32), e = P(0, -0.32); if (s > 0) D.quad(at(a, F + 0.92), at(b, F + 0.92), at(c, F + 0.92), at(e, F + 0.92), 0xc9b48c, G.PAINT); else D.quad(at(b, F + 0.92), at(a, F + 0.92), at(e, F + 0.92), at(c, F + 0.92), 0xc9b48c, G.PAINT); face(0, 0.82, 0.06, F + 0.84, F + 0.92, 0xb9a278, G.PAINT); }
    { const a = at(P(0.80, 0), F + 0.9), b = at(P(0.80, -0.3), F + 0.9), c = at(P(0.80, -0.3), head), e = at(P(0.80, 0), head); D.quad(a, b, c, e, STONE, G.RUBBLE, true); }
    S.field([F + 0.92, F + 1.32, F + 1.72, head].map((y) => [0.03, 0.41, 0.79].map((k) => at(P(k, -0.1), y))), { ribs: () => false, shadow: false, milk: 0 });
    for (const k of [0.03, 0.41, 0.79]) S.rib(at(P(k, -0.1), F + 0.92), at(P(k, -0.1), head), 0.06, false, ALU); for (const y of [F + 1.32, F + 1.72, head - 0.03]) S.rib(at(P(0.03, -0.1), y), at(P(0.79, -0.1), y), 0.045, false, ALU);
  }
  // Steel posts beside and between the doors, and the lintel.
  const fz = PORCH.z + PORCH.b - 0.09;
  for (const [x, w] of [[-2.08, 0.2], [0, 0.24], [2.08, 0.2]]) D.box(x, F + DOOR.h / 2, fz, w, DOOR.h + 0.2, 0.2, STEEL, G.PAINT, 'tb');
  D.box(0, F + DOOR.h + 0.06, fz, 4.32, 0.1, 0.22, STEEL, G.PAINT); D.box(0, F - 0.005, fz + 0.06, 4.0, 0.03, 0.4, 0x7e8588, G.PAINT, 'b');
}

/** Flat wings of rough stone, each with a green awning over a band of low windows. */
export function wings(D: Shape, T: Shape) {
  const { x0, x1, z0, z1, top } = WING, w = x1 - x0, d = z1 - z0;
  for (const s of [1, -1]) {
    const x = s * (x0 + x1) / 2;
    D.box(x, (4.6 + top) / 2, (z0 + z1) / 2, w, top - 4.6, d, STONE, G.RUBBLE, s > 0 ? 'btk' : 'btf');
    // The side towards the lobby lies under a roof and has the sun along it: it goes with the steel, which takes no shadows.
    if (s > 0) T.quad([x0, F - 0.1, z0], [x0, F - 0.1, z1], [x0, top, z1], [x0, top, z0], 0xb08d5c, G.RUBBLE); else T.quad([-x0, F - 0.1, z1], [-x0, F - 0.1, z0], [-x0, top, z0], [-x0, top, z1], 0xb08d5c, G.RUBBLE);
    D.quad([x - w / 2, top - 0.12, z1], [x + w / 2, top - 0.12, z1], [x + w / 2, top - 0.12, z0], [x - w / 2, top - 0.12, z0], 0x57554f, 0);
    // Coping.
    for (const [cx, cz, lx, lz] of [[x, z1, w + 0.2, 0.34], [s * x1, (z0 + z1) / 2, 0.34, d + 0.2], [x, z0 + 0.05, w + 0.2, 0.3], [s * (x0 + 0.05), (z0 + z1) / 2, 0.3, d]]) D.box(cx, top, cz, lx, 0.09, lz, 0x5f6d62, G.PAINT);
    const a = s * 5.35, b = s * 9.85, l = min(a, b), r = max(a, b), y1 = 9.62, y0 = 9.16;
    D.quad([l, y0, z1 + 0.46], [r, y0, z1 + 0.46], [r, y1, z1 + 0.04], [l, y1, z1 + 0.04], GREEN, G.PAINT); D.quad([l, y0 - 0.09, z1 + 0.46], [r, y0 - 0.09, z1 + 0.46], [r, y0, z1 + 0.46], [l, y0, z1 + 0.46], DARK, G.PAINT); D.quad([l, y0 - 0.09, z1], [r, y0 - 0.09, z1], [r, y0 - 0.09, z1 + 0.46], [l, y0 - 0.09, z1 + 0.46], 0x26352f, G.PAINT);
    for (const [u, f] of [[l, true], [r, false]] as const) { const p: V3[] = [[u, y0 - 0.09, z1], [u, y0 - 0.09, z1 + 0.46], [u, y1, z1 + 0.04], [u, y1, z1]]; if (f) D.quad(p[0], p[1], p[2], p[3], GREEN, G.PAINT); else D.quad(p[1], p[0], p[3], p[2], GREEN, G.PAINT); }
    for (let i = 1; i < 6; i++) { const u = l + ((r - l) * i) / 6; D.beam([u, y0, z1 + 0.465], [u, y1, z1 + 0.045], 0.02, SEAM, G.PAINT); }
    // Windows in its shade.
    D.box((l + r) / 2, 8.82, z1 + 0.01, r - l - 0.3, 0.5, 0.04, 0x55625b, G.PAINT);
    for (let i = 0; i < 4; i++) { const c = l + 0.15 + ((r - l - 0.3) * (i + 0.5)) / 4; D.box(c, 8.82, z1 + 0.035, (r - l - 0.3) / 4 - 0.07, 0.4, 0.02, 0x141b1c, 13); }
    D.box((l + r) / 2, 8.52, z1 + 0.07, r - l, 0.08, 0.2, 0xb9a278, G.PAINT);
  }
}
const { min, max } = Math;

/** One leaf, hinged at its left edge, and its glass. */
let leaf: { frame: THREE.BufferGeometry; pane: THREE.BufferGeometry; words: THREE.BufferGeometry; ink: THREE.Material } | null = null;
function leaves() {
  if (leaf) return leaf;
  const { w, h } = DOOR, S = new Shape(), K = new Skin([0, 1, -5]), t = 0.045;
  for (const [x, y, sx, sy] of [[0.055, h / 2, 0.11, h - 0.03], [w - 0.055, h / 2, 0.11, h - 0.03], [w / 2, h - 0.075, w - 0.22, 0.13], [w / 2, 0.12, w - 0.22, 0.2], [w / 2, 1.0, w - 0.22, 0.035]]) S.box(x, y, 0, sx, sy, t, ALU, G.PAINT);
  for (const z of [0.05, -0.05]) S.box(w - 0.13, 1.03, z, 0.085, 0.27, 0.05, 0x22282a, G.PAINT);
  // The glass and the letters turn about the middle of the leaf, the frame about its hinge.
  K.quad([0.11 - w / 2, 0.2, 0], [w / 2 - 0.11, 0.2, 0], [w / 2 - 0.11, h - 0.13, 0], [0.11 - w / 2, h - 0.13, 0], [0.2, 0.3, 0.58, 0.3, 0.58, 0.6, 0.2, 0.6], 0, [9, 9, 9]);
  // White letters at eye level, on both halves of a pair.
  const map = paint(256, 128, (c, W, H) => { c.fillStyle = '#eef2f0'; c.textAlign = 'center'; c.font = `600 30px ${DISPLAY}`; ['OPEN DAILY', 'FREE ADMISSION', 'NO FOOD INSIDE'].forEach((s, i) => c.fillText(s, W / 2, H * 0.3 + i * 36, W * 0.94)); });
  map.userData.shared = true;
  const words = new THREE.PlaneGeometry(0.56, 0.28).translate(0, 1.27, 0.012);
  const frame = geometry(S.done()), pane = K.panes();
  for (const g of [frame, pane, words]) g.userData.shared = true;
  return (leaf = { frame, pane, words, ink: decalMaterial(map, 0, true) });
}
/** The four leaves. They swing out when somebody comes near, and shut behind them. */
export function doors() {
  const L = leaves(), root = new THREE.Group(), parts = [new THREE.InstancedMesh(L.frame, HOUSE, 4), new THREE.InstancedMesh(L.pane, GLASS, 4), new THREE.InstancedMesh(L.words, L.ink, 4)], open = [0, 0], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  parts[1].renderOrder = 9;
  const set = () => { DOOR.hinges.forEach(([x, dir], i) => {
    const k = open[i >> 1], t = -k * k * (3 - 2 * k) * 1.5 * dir, z = DOOR.z - 0.06, u = (dir * DOOR.w) / 2;
    parts[0].setMatrixAt(i, M.compose(P.set(x, F, z), Q.setFromAxisAngle(UP, t + (dir < 0 ? Math.PI : 0)), one));
    M.compose(P.set(x + Math.cos(t) * u, F, z - Math.sin(t) * u), Q.setFromAxisAngle(UP, t), one); parts[1].setMatrixAt(i, M); parts[2].setMatrixAt(i, M);
  }); for (const m of parts) m.instanceMatrix.needsUpdate = true; };
  set();
  for (const m of parts) { m.frustumCulled = false; m.receiveShadow = false; }
  root.add(...parts);
  /** `x`, `z` and `y` are the player's place in the house's frame. */
  return { root, step(dt: number, x: number, z: number, y: number) {
    const near = Math.hypot(x, z - DOOR.z); root.visible = near < 130; parts[2].visible = near < 16;
    let moved = false;
    for (const i of [0, 1]) { const c = i ? 1.05 : -1.05, want = Math.abs(y - F) < 2 && Math.abs(z - DOOR.z) < 2.6 && Math.abs(x - c) < (Math.abs(z - DOOR.z) < 0.7 ? 1.15 : 1.9) ? 1 : 0, v = open[i]; open[i] = want > v ? min(1, v + dt * 3.4) : max(0, v - dt * 1.3 * (want < v ? 1 : 0)); if (open[i] !== v) moved = true; }
    if (moved) set();
  }, open };
}
