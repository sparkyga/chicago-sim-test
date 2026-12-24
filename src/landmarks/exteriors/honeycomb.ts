import * as THREE from 'three';
import { M } from '../../game/art';
import { glassMaterial } from '../../render/materials';
import { C } from '../../world/classes';
import { facing } from '../shows/kit';
import { box, SERIF, write, type Kit } from './kit';
import { Boards } from './southpond';

/** Half the mapped outline, 13.4 by 9.4 m, and the height of the crown. */
const LONG = 13.0, HALF = 4.45, HIGH = 5.55;
/** Timbers one behind the other, how often two neighbours touch on the way over, half their thickness and half their depth. */
const RIBS = 19, CELLS = 9, THIN = 0.042, DEEP = 0.165, STEP = LONG / RIBS, SWING = (STEP - THIN * 2.1) / 2;
const mix = (a: number, b: number, t: number) => [16, 8, 0].reduce((o, s) => o | (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s), 0);

/** The arch at South Pond: deep, thin bands of bent wood that swing together and apart, bolted where they touch, so that the gaps between
 *  them are cells. The upper cells carry milky shells. It stands on steel shoes on a floor of planks, open at both ends. */
export function honeycomb(k: Kit) {
  // The axis runs from the south pond towards the skyline, a little west of north.
  const p = k.at(1462.85, 240.3, Math.atan2(12.7, -4.4) - Math.PI), D = p.draw, up = 0.1;
  /** A point on the vault: `s` along the axis, `a` from 0 (left foot) to 1 (right foot), `r` metres outside the middle line. */
  const at = (s: number, a: number, r = 0): [number, number, number] => {
    const t = Math.PI * (1 - a), c = Math.cos(t), e = Math.sin(t), y = HIGH * Math.sign(e) * Math.abs(e) ** 0.86, nx = c * HIGH, ny = e * HALF, l = Math.hypot(nx, ny);
    return [s, up + 0.2 + y * 0.96 + (ny / l) * r, HALF * c + (nx / l) * r];
  };
  const wave = (i: number, a: number) => -LONG / 2 + STEP * i + (i % 2 ? 1 : -1) * SWING * Math.cos(a * CELLS * Math.PI * 2);
  const N = CELLS * 8;
  for (let i = 0; i <= RIBS; i++) for (let j = 0; j < N; j++) {
    // The wide faces are pale, silvery near the ground where hands and rain reach them; the narrow edges are dark.
    const a = j / N, b = (j + 1) / N, P = (q: number, s: number, r: number) => at(wave(i, q) + s * THIN, q, r * DEEP), y = at(0, (a + b) / 2)[1], face = mix(0xc2ab93, 0xd6b47c, Math.min(1, Math.max(0, (y - 0.8) / 2.4))), side = i % 2 ? face : mix(face, 0xb9976a, 0.22), dark = 0x7a6048;
    D.quad(P(b, 1, -1), P(a, 1, -1), P(a, 1, 1), P(b, 1, 1), side); D.quad(P(a, -1, -1), P(b, -1, -1), P(b, -1, 1), P(a, -1, 1), side);
    D.quad(P(b, 1, 1), P(a, 1, 1), P(a, -1, 1), P(b, -1, 1), dark); D.quad(P(b, -1, -1), P(a, -1, -1), P(a, 1, -1), P(b, 1, -1), dark);
  }
  // Bolts where two bands lie against each other: three pairs on either side of the joint.
  for (let i = 0; i <= RIBS; i++) for (let c = 0; c <= CELLS * 2; c++) {
    const a = c / (CELLS * 2), toward = ((i % 2 ? 1 : -1) * (c % 2 ? -1 : 1)) as 1 | -1, there = i + toward; if (there < 0 || there > RIBS || a < 0.03 || a > 0.97) continue;
    for (const [e, r] of [[-0.012, -0.5], [0, 0.35], [0.012, -0.5]]) { const m = at(wave(i, a + e) - toward * (THIN + 0.004), a + e, r * DEEP), u = at(0, a + e + 0.001, r * DEEP), v = at(0, a + e, (r + 0.1) * DEEP), o = at(0, a + e, r * DEEP), l = Math.hypot(u[1] - o[1], u[2] - o[2]), ty = ((u[1] - o[1]) / l) * 0.014, tz = ((u[2] - o[2]) / l) * 0.014, w = Math.hypot(v[1] - o[1], v[2] - o[2]), ry = ((v[1] - o[1]) / w) * 0.014, rz = ((v[2] - o[2]) / w) * 0.014; facing(D, [m[0], m[1] - ty - ry, m[2] - tz - rz], [m[0], m[1] + ty - ry, m[2] + tz - rz], [m[0], m[1] + ty + ry, m[2] + tz + rz], [m[0], m[1] - ty + ry, m[2] - tz + rz], [-toward, 0, 0], 0x8d8a80, M.GLOSS); }
  }
  // Shells: each fills the cell between two bands, on the outside, where nobody can reach.
  const pos: number[] = [], nrm: number[] = [], idx: number[] = [], U = 6, V = 2;
  for (let i = 0; i < RIBS; i++) for (let c = i % 2 ? 0 : -0.5; c < CELLS; c++) {
    const a0 = c / CELLS, a1 = (c + 1) / CELLS; if (a0 < 0.02 || a1 > 0.98 || Math.min(at(0, a0)[1], at(0, a1)[1]) < 1.7) continue;
    const base = pos.length / 3;
    for (let u = 0; u <= U; u++) for (let v = 0; v <= V; v++) {
      const a = a0 + ((a1 - a0) * u) / U, s0 = wave(i, a), s1 = wave(i + 1, a), g = v / V, out = Math.sin((u / U) * Math.PI) * Math.sin(g * Math.PI);
      const q = at(s0 + (s1 - s0) * g, a, DEEP + 0.02 + 0.3 * out), n = at(0, a, 1), o = at(0, a, 0);
      pos.push(...q); nrm.push((g - 0.5) * 0.8, n[1] - o[1], n[2] - o[2]);
      if (u && v) { const e = base + u * (V + 1) + v; idx.push(e - V - 2, e - V - 1, e, e - V - 2, e, e - 1); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setIndex(idx);
  const mat = glassMaterial(0xf4f3e6, 0.74);
  mat.userData.own = true;
  const shells = new THREE.Mesh(geo, mat);
  shells.position.set(p.x - k.x, p.y - k.y, p.z - k.z); shells.rotation.y = p.a; shells.renderOrder = 2;
  k.extra.push(shells);
  // The floor of planks, a frame around it, and a steel shoe under every pair of timbers.
  const X = LONG / 2 + 1.1, Z = HALF + 0.75, B = new Boards(); B.quad([[-X, up, Z], [X, up, Z], [X, up, -Z], [-X, up, -Z]], [[-X, Z], [X, Z], [X, -Z], [-X, -Z]]);
  const floor = B.mesh(); floor.position.copy(shells.position); floor.rotation.y = p.a; floor.castShadow = false; k.extra.push(floor); k.cast = 150;
  D.box(0, up - 0.22, 0, X * 2, 0.42, Z * 2, 0x8d7f6f, 0, 'tb'); p.floors.quad(p.world(-X, up, -Z), p.world(X, up, -Z), p.world(X, up, Z), p.world(-X, up, Z), 0.35, C.BOARDWALK); p.block([[-X, -Z], [X, -Z], [X, Z], [-X, Z]], -0.8, up - 0.05);
  for (const s of [1, -1]) {
    for (let i = 0; i <= RIBS; i += 1) { const x = wave(i, s < 0 ? 0 : 1); if (i % 2 === 0 && i > 0) continue; const w = i === RIBS ? 0.12 : 0.26, m = i === RIBS ? x : x + THIN; D.box(m, up + 0.03, s * HALF, w + 0.12, 0.05, 0.42, 0xb9b39f); D.box(m, up + 0.13, s * HALF, w, 0.2, 0.16, 0xcac4ae); D.cylZ(m, up + 0.15, s * HALF, 0.05, 0.24, 8, 0x8d8a80, M.GLOSS); }
    p.block([[-LONG / 2 - 0.1, s * (HALF - 0.28)], [LONG / 2 + 0.1, s * (HALF - 0.28)], [LONG / 2 + 0.1, s * (HALF + 0.24)], [-LONG / 2 - 0.1, s * (HALF + 0.24)]], 0, 2.3);
  }
  for (let j = 0; j < 12; j++) { const [a, b] = [0.06 + (0.88 * j) / 12, 0.06 + (0.88 * (j + 1)) / 12], q = (s: number, e: number) => { const v = at(s, e, 0.3); return p.world(v[0], v[1], v[2]); }; p.floors.quad(q(-LONG / 2, a), q(LONG / 2, a), q(LONG / 2, b), q(-LONG / 2, b), 0.45, C.DECK); }
  // A board where the way from the pond comes in.
  const bx = -X + 0.5, bz = Z - 0.5; for (const e of [0.42, -0.42]) D.box(bx, 0.62, bz + e, 0.05, 1.1, 0.05, 0x2b2f30); D.box(bx, 1.0, bz, 0.04, 0.62, 0.9, 0x2b2f30); p.post(bx, bz, 0.4, 0, 1.4);
  p.board(0.84, 0.56, (c, w, h) => { box(c, 0, 0, w, h, '#f2efe2'); write(c, 'THE HONEYCOMB', w / 2, h * 0.2, w * 0.86, h * 0.15, '#35513f', { weight: 800 }); ['The idea came from a', 'tortoise. It has a roof', 'on every side, too.'].forEach((t, i) => write(c, t, w / 2, h * (0.45 + i * 0.18), w * 0.86, h * 0.11, '#2c352d', { weight: 600, font: SERIF })); }, bx - 0.026, 1.0, bz, { a: Math.PI, px: 210 });
}
