import * as THREE from 'three';
import { M } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { warm, type Kit, type Place } from '../exteriors/kit';
import { dice, smooth, type V3 } from '../halls/form';
import { canna, Plant, twigs } from './flora';
import { FRONT, G } from './glass';
import { LEAF_OUT } from './leaf';
import { F, SITE, table } from './plan';

/** What lies in front of the glass house: pale concrete with cracks, beds with conifers against the stone walls, tubs of cannas, benches and lamps.
 *  Everything is given in the frame of the house. */
const { abs, cos, sin, hypot, max, min, PI, round } = Math;
const CONCRETE = 0xcdc6b6, BARK = 0x6b4d33, CLAY = 0xb8663f;
/** The near and the far edge of the concrete, by the distance from the middle line. In front of the door it reaches the wall. */
const NEAR = table([[0, 24.62], [2.12, 24.62], [3.2, 23.6], [3.7, 24.6], [4.4, 25.0], [16, 25.2], [19, 26.0]]), FAR = table([[0, 32.7], [4, 32.6], [9, 31.9], [13.5, 30.4], [19, 28.4]]);
/** Backless benches along its edge, as x and z. */
export const BENCHES: [number, number][] = [[-8.3, 31.35], [-4.7, 31.9], [-1.25, 32.1], [2.2, 32.1], [5.65, 31.85], [9.1, 31.2]];

/** Height of the paving over a point. The ground in front lies half a metre lower than the floor inside, so the concrete climbs gently to the door. */
export function paving(ground: (x: number, z: number) => number) {
  const up = F - 0.012 - ground(0, 24.7);
  return (x: number, z: number) => ground(x, z) + up * (1 - smooth(0.4, 9.6, hypot(max(0, abs(x) - 2.1), max(0, z - 24.7)))) + 0.025;
}

/** Conifer: whorls of hanging branches, each a ragged ring. `slim` is a columnar one. */
export function conifer(D: Shape, x: number, y: number, z: number, h: number, r: number, color: number, seed: number, slim = false) {
  const q = dice(seed * 911 + 5), n = slim ? 7 : 8, N = slim ? max(7, round(h / 0.62)) : max(5, round(h / 0.95)), wide = table([[0, 0.72], [0.18, 1], [0.5, 0.92], [0.78, 0.6], [1, 0.12]]), k = (c: number, f: number) => [16, 8, 0].reduce((o, s) => o | (min(255, round(((c >> s) & 255) * f)) << s), 0);
  D.cyl(x, z, y - 0.2, y + h * 0.16, r * 0.11 + 0.05, r * 0.09 + 0.04, 6, 0x54402f, M.BOARDS, false);
  for (let i = 0; i < N; i++) {
    const u = i / N, y0 = y + h * (0.05 + u * 0.88), y1 = min(y + h, y0 + (h / N) * (slim ? 3.1 : 1.55)), R = r * (slim ? wide(u) : (1 - u) ** 0.85) * (0.92 + q() * 0.16) + 0.05, a0 = q() * 6.28, drop = slim ? -0.5 : 0.1;
    for (let j = 0; j < n; j++) {
      // Every other branch reaches further out and hangs lower.
      const p = (e: number): V3 => { const a = a0 + (e / n) * 2 * PI, o = e % 2 ? 0.74 : 1.06; return [x + cos(a) * R * o, y0 - (e % 2 ? -0.12 : drop) * (h / N), z + sin(a) * R * o]; }, t: V3 = [x, y1, z], A = p(j), B = p((j + 1) % n);
      D.quad(B, A, t, t, k(color, 0.84 + 0.30 * q()), M.FOLIAGE); D.quad(A, B, [x, y0 + 0.12, z], [x, y0 + 0.12, z], k(color, 0.5), M.FOLIAGE);
    }
  }
}

/** Big terracotta tub with a rolled rim; gives the height of its earth. */
function tub(p: Place, x: number, y: number, z: number, r: number, h: number) {
  const D = p.draw; D.cyl(x, z, y - 0.04, y + h * 0.82, r * 0.70, r * 0.95, 14, CLAY, 0, false); D.cyl(x, z, y + h * 0.80, y + h, r * 1.04, r * 1.08, 14, 0xc4704a, 0, false); D.cyl(x, z, y + h * 0.80, y + h * 0.801, r * 0.9, r * 1.04, 14, 0x9a5434, 0, false); D.cyl(x, z, y + h * 0.985, y + h, r * 1.08, r * 0.97, 14, 0xc4704a, 0, false); D.cyl(x, z, y + h * 0.95, y + h * 0.97, r * 1.0, r * 1.0, 12, 0x4b3728);
  p.post(x, z, r, y - 0.3, y + h);
  return y + h * 0.95;
}

/** Park lamp of the conservatory: a tapering concrete post, a copper collar and a white globe. */
function lamp(p: Place, x: number, z: number, y: number) {
  const D = p.draw, C = 0xbdb6a5;
  p.frame(x, y, z, 0.4); D.cyl(0, 0, -0.2, 0.5, 0.27, 0.17, 8, C, M.CONCRETE, false); D.cyl(0, 0, 0.5, 2.75, 0.15, 0.10, 8, C, 0, false);
  D.cyl(0, 0, 2.7, 3.12, 0.125, 0.115, 8, 0x5f9a86, M.GLOSS, false); for (const h of [2.74, 2.88, 3.02]) D.cyl(0, 0, h, h + 0.05, 0.15, 0.15, 8, 0x74b09a, M.GLOSS); D.cyl(0, 0, 3.12, 3.24, 0.075, 0.16, 8, 0x5f9a86, M.GLOSS);
  D.ball(0, 3.45, 0, 0.24, 0.24, 0.24, 12, 0xf3f1e8, M.LAMP);
  p.frame(); p.post(x, z, 0.2, y - 0.3, y + 3.3);
}

export function forecourt(k: Kit) {
  const p = k.at(SITE.x, SITE.z, SITE.a, 0), D = p.draw, top = paving((x, z) => p.under(x, z)), on = warm(), Q = new Shape(), W = (x: number, y: number, z: number) => p.world(x, y, z), r = dice(77);
  Q.at(SITE.x - k.x, -k.y, SITE.z - k.z, SITE.a);
  // Paving, in strips that follow the ground.
  const xs: number[] = []; for (let x = -19; x <= 19.01; x += 38 / 34) xs.push(x);
  const P = (x: number, t: number): V3 => { const a = abs(x), z = NEAR(a) + (FAR(a) - NEAR(a)) * t; return [x, top(x, z), z]; }, R = 6;
  for (let i = 0; i + 1 < xs.length; i++) {
    for (let j = 0; j < R; j++) { const a = P(xs[i], j / R), b = P(xs[i + 1], j / R), c = P(xs[i + 1], (j + 1) / R), d = P(xs[i], (j + 1) / R); Q.quad(d, c, b, a, CONCRETE, G.CRACKED); k.floors.quad(W(...a), W(...b), W(...c), W(...d), 0.3); }
    const a = P(xs[i], 1), b = P(xs[i + 1], 1), n0 = P(xs[i], 0), n1 = P(xs[i + 1], 0), low = (v: V3): V3 => [v[0], v[1] - 0.6, v[2]];
    Q.quad(low(a), low(b), b, a, 0xaaa391, G.CRACKED); Q.quad(low(n1), low(n0), n0, n1, 0xaaa391, G.CRACKED);
  }
  for (const s of [-1, 1]) for (let j = 0; j < R; j++) { const a = P(s * 19, j / R), b = P(s * 19, (j + 1) / R); Q.quad([a[0], a[1] - 0.4, a[2]], [b[0], b[1] - 0.4, b[2]], b, a, 0xaaa391, G.CRACKED, true); }
  // Beds against the walls: bark, a low edge of stones, and evergreens.
  for (const s of [-1, 1]) {
    const cols = [3.35, 4.4, 5.6, 7, 8.5, 10.35, 10.5, 12.5, 14.5, 16.5, 18.5, 21], near = (x: number) => (x < 10.4 ? max(22.7, 26.7 - x) : x < 18 ? 11.9 : 11.9 + (x - 18) * 0.9), far = (x: number) => (x < 16 ? NEAR(x) + 0.02 : 25.2 - (x - 16) * 1.3);
    const B = (x: number, t: number): V3 => { const z = near(x) + (far(x) - near(x)) * t; return [s * x, top(s * x, z) + 0.05, z]; };
    for (let i = 0; i + 1 < cols.length; i++) { const x0 = cols[i], x1 = cols[i + 1]; if (x1 - x0 < 0.2) continue; const n = x0 < 10.4 ? 1 : 5; for (let j = 0; j < n; j++) { const a = B(x0, j / n), b = B(x1, j / n), c = B(x1, (j + 1) / n), d = B(x0, (j + 1) / n); if (s > 0) Q.quad(d, c, b, a, BARK, G.BARK); else Q.quad(c, d, a, b, BARK, G.BARK); } }
    for (let x = 4.5; x < 19.5; x += 0.52 + r() * 0.3) { const z = far(x) - 0.1, w = 0.17 + r() * 0.13; if (x < 16) D.ball(s * x, top(s * x, z) + 0.03, z, w, w * 0.62, w * 0.7, 5, [0xa39a88, 0x8f8676, 0xb3a78f][round(r() * 2)], M.ROCK, -0.3, 1); }
  }
  // Conifers, as they stand in the photos: a dark pair beside the door, blue spruces and slender ones further out.
  const PINE = 0x3b5a3a, DEEP = 0x2f4d36, BLUE = 0x6c8c8a, YEW = 0x466b3c;
  for (const [x, z, h, w, c, slim] of [
    [-5.0, 24.0, 5.9, 0.95, PINE, 1], [5.0, 23.95, 4.7, 1.25, DEEP, 0], [-7.6, 23.9, 2.3, 1.05, YEW, 0], [7.4, 24.0, 2.6, 1.1, BLUE, 0], [-9.6, 23.9, 6.9, 0.85, DEEP, 1], [9.7, 24.0, 5.6, 0.55, PINE, 1],
    [-12.4, 22.4, 7.6, 1.9, DEEP, 0], [12.6, 22.6, 3.4, 1.4, BLUE, 0], [-15.6, 20.6, 8.6, 2.2, BLUE, 0], [15.2, 20.8, 6.8, 0.9, PINE, 1], [-13.4, 17.6, 4.6, 1.5, PINE, 0], [13.2, 17.4, 4.2, 1.3, DEEP, 0], [-18.6, 17.4, 5.4, 1.6, DEEP, 0], [18.4, 17.0, 6.4, 1.8, BLUE, 0],
  ]) { const y = top(x, z); conifer(D, x, y, z, h, w, c, round(abs(x * 7 + z * 3)), !!slim); p.post(x, z, slim ? w * 0.7 : 0.35, y - 0.3, y + h * 0.8); }
  // Clipped yews and spreading junipers between them.
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = 5.8 + ((i >> 1) / 13) * 11.5 + (r() - 0.5) * 0.5, z = 23.35 + r() * 1.1 - max(0, x - 13) * 0.35, w = 0.42 + r() * 0.34, y = top(s * x, z); D.ball(s * x, y + w * 0.3, z, w, w * (0.55 + r() * 0.4), w * 0.85, 7, [0x4c7440, 0x3e6338, 0x5f8347, 0x6d8d57][round(r() * 3)], M.FOLIAGE, -0.55, 1); }
  // A plum with dark red leaves on the right, bare in winter.
  { const x = 11.4, z = 24.3, y = top(x, z); D.tube([[x, y - 0.1, z], [x + 0.05, y + 0.9, z], [x - 0.05, y + 1.5, z]], [0.1, 0.075, 0.06], 6, 0x4b3a34, M.BOARDS); for (let i = 0; i < 6; i++) { const a = i * 1.05, e: V3 = [x + cos(a) * 0.95, y + 2.5 + (i % 3) * 0.32, z + sin(a) * 0.75]; D.tube([[x, y + 1.4, z], [x + cos(a) * 0.4, y + 2.0, z + sin(a) * 0.3], e], [0.05, 0.03, 0.012], 4, 0x4b3a34); if (on) D.ball(e[0] * 0.92 + x * 0.08, e[1], e[2] * 0.92 + z * 0.08, 0.85, 0.66, 0.78, 7, [0x7a3a40, 0x8a4745, 0x6b3039][i % 3], M.FOLIAGE); } if (on) D.ball(x, y + 3.2, z, 0.9, 0.7, 0.85, 7, 0x84413f, M.FOLIAGE); p.post(x, z, 0.12, y - 0.2, y + 2); }
  const m = new THREE.Mesh(geometry(Q.done()), FRONT); m.receiveShadow = true; k.extra.push(m);
  // Tubs: cannas while it is warm, red twigs and spruce for the winter.
  const L = new Plant();
  for (const [x, z, s] of [[-3.3, 25.35, 1.05], [-4.75, 25.75, 0.95], [3.3, 25.35, 1.05], [4.7, 25.8, 0.95], [-7.3, 26.0, 0.85], [7.4, 26.05, 0.85], [-10.6, 30.5, 0.9], [11.0, 30.3, 0.9]]) {
    const y = top(x, z), e = tub(p, x, y, z, 0.43 * s, 0.66 * s);
    if (on) { canna(L, x, e, z, 1.25 * s, round(abs(x * 10)), abs(x) > 7 ? 1 : 0); for (let i = 0; i < 7; i++) { const a = i * 0.9; D.ball(x + cos(a) * 0.37 * s, e + 0.05, z + sin(a) * 0.37 * s, 0.13, 0.1, 0.13, 5, [0xd8483a, 0xe9a23a, 0x5f8f45][i % 3], M.FOLIAGE); } }
    else { twigs(L, x, e, z, 1.3 * s, round(abs(x * 10))); for (let i = 0; i < 8; i++) { const a = i * 0.785; D.ball(x + cos(a) * 0.3 * s, e + 0.03, z + sin(a) * 0.3 * s, 0.17, 0.13, 0.17, 5, 0x3d5f3a, M.FOLIAGE); } }
  }
  const leaves = new THREE.Mesh(L.done(), LEAF_OUT); leaves.geometry.userData.shared = false; leaves.position.set(SITE.x - k.x, -k.y, SITE.z - k.z); leaves.rotation.y = SITE.a; leaves.receiveShadow = leaves.castShadow = true; k.extra.push(leaves);
  // Benches of pale, weathered wood, for a look at the house or at the garden.
  for (const [x, z] of BENCHES) {
    const y = top(x, z), c = 0xb7ae9c; p.frame(x, y, z);
    for (let i = 0; i < 4; i++) D.box(0, 0.445, -0.165 + i * 0.11, 1.72, 0.045, 0.095, c, M.BOARDS);
    for (const u of [-0.7, 0.7]) { D.box(u, 0.4, 0, 0.07, 0.07, 0.44, 0xa59c8a, M.BOARDS); for (const v of [-0.15, 0.15]) D.beam([u, -0.06, v * 1.25], [u, 0.42, v], 0.075, 0xa59c8a, M.BOARDS); } D.beam([-0.7, 0.2, 0], [0.7, 0.2, 0], 0.05, 0xa59c8a, M.BOARDS);
    p.bump(-0.86, 0.86, -0.22, 0.22, -0.2, 0.47); p.frame();
  }
  for (const [x, z] of [[-10.7, 32.5], [10.7, 32.2], [-22.5, 29.4], [20.6, 30.6]]) lamp(p, x, z, abs(x) < 19 ? max(p.under(x, z), top(x, z)) : p.under(x, z));
  // Black iron bin beside the door, and a sandwich board that says the only thing people ask.
  { const x = -6.1, z = 25.9, y = top(x, z); p.frame(x, y, z); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; D.beam([cos(a) * 0.27, 0.04, sin(a) * 0.27], [cos(a) * 0.29, 0.86, sin(a) * 0.29], 0.035, 0x23282a); } D.cyl(0, 0, 0.03, 0.8, 0.24, 0.25, 10, 0x1b1f20, 0, false); D.cyl(0, 0, 0.84, 0.93, 0.31, 0.2, 12, 0x23282a, M.GLOSS); p.frame(); p.post(x, z, 0.3, y - 0.2, y + 0.9); }
}
