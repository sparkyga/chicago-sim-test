import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Clay, type V } from '../exteriors/clay';
import { cosy } from './light';

const { sin, cos, PI, min, max, abs } = Math;
export type Id = 'duck' | 'dog' | 'ball' | 'queen' | 'umbrella' | 'boot';
/** One storey of what is solid in a thing: from, to, middle x and z, half sizes along it and across. */
export type Layer = [y0: number, y1: number, x: number, z: number, rx: number, rz: number];
export interface Thing {
  id: Id; name: string; /** With an article, for a sentence, and in capitals for the paper. */ a: string; caps: string;
  /** Height in metres, once it stands in the city. */ high: number; /** Radius of what it stands on. */ foot: number;
  solid: Layer[]; /** Where one lands best, and the red lamp by night: x, y, z. */ top: V; floats?: boolean;
}
/** Slices of an egg, for walls and roofs one can stand on. */
const egg = (x: number, y: number, z: number, rx: number, ry: number, rz: number, n: number): Layer[] => Array.from({ length: n }, (_, i): Layer => { const a = -1 + (2 * i) / n, b = a + 2 / n, m = min(abs(a), abs(b)) * (a < 0 && b > 0 ? 0 : 1), k = Math.sqrt(1 - m * m * 0.98); return [y + a * ry, y + b * ry, x, z, rx * k, rz * k]; });

/** Everything in metres of the city: 60 m there are 24 mm on the table. */
export const THINGS: Thing[] = [
  { id: 'duck', name: 'Duck', a: 'the duck', caps: 'DUCK', high: 60, foot: 24, floats: true, top: [16, 60, 0], solid: [...egg(-3, 19, 0, 33, 20, 23, 7), ...egg(16, 47, 0, 14, 13, 13, 5), [40, 46, 32, 0, 6, 7]] },
  { id: 'dog', name: 'Hot dog', a: 'the hot dog', caps: 'HOT DOG', high: 32, foot: 34, top: [0, 32, 0], solid: [[0, 10, 0, 0, 43, 16], [10, 20, 0, 0, 45, 18], [20, 27, 0, 0, 50, 12], [27, 31, 0, 0, 48, 7]] },
  { id: 'ball', name: 'Baseball', a: 'the baseball', caps: 'BASEBALL', high: 52, foot: 18, top: [0, 52, 0], solid: egg(0, 26, 0, 26, 26, 26, 9) },
  { id: 'queen', name: 'Queen', a: 'the queen', caps: 'CHESS QUEEN', high: 76, foot: 16, top: [0, 76, 0], solid: [[0, 9, 0, 0, 17, 17], [9, 16, 0, 0, 12.5, 12.5], [16, 46, 0, 0, 8.4, 8.4], [46, 52, 0, 0, 13, 13], [52, 68, 0, 0, 11, 11], [68, 74, 0, 0, 4, 4]] },
  { id: 'umbrella', name: 'Umbrella', a: 'the umbrella', caps: 'UMBRELLA', high: 72, foot: 12, top: [0, 72, 0], solid: [[0, 4, 0, 0, 13, 13], [4, 50, 0, 0, 1.9, 1.9], [47, 53, 0, 0, 35, 35], [53, 59, 0, 0, 29, 29], [59, 65, 0, 0, 20, 20], [65, 69, 0, 0, 9, 9]] },
  { id: 'boot', name: 'Left boot', a: 'the left boot', caps: 'LEFT BOOT', high: 62, foot: 24, top: [-15, 62, 0], solid: [[0, 7, 3, 1, 34, 14], [7, 20, 5, 1, 31, 12.5], [20, 28, -5, 0, 20, 12], [28, 62, -14, 0, 14.5, 12.5]] },
];
export const thing = (id: Id) => THINGS.find((t) => t.id === id)!;

const PALE = 0xe2c08c, WALNUT = 0x6a4226, CHERRY = 0xa9402f, YOLK = 0xe8b338, BILL = 0xd9702b;
/** A turned shape: radius and height, from the foot up. */
const lathe = (S: Shape, line: [number, number][], n: number, h: number, x = 0, z = 0) => { for (let j = 0; j + 1 < line.length; j++) { const [r0, y0] = line[j], [r1, y1] = line[j + 1]; if (abs(y1 - y0) < 0.01) { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI, p = (r: number, q: number) => [x + cos(q) * r, y0, z + sin(q) * r]; if (r1 < r0) S.quad(p(r1, a), p(r1, b), p(r0, b), p(r0, a), h); else S.quad(p(r0, b), p(r0, a), p(r1, a), p(r1, b), h); } } else S.cyl(x, z, y0, y1, max(0.01, r0), max(0.01, r1), n, h, 0, false); } };

const CARVE: Record<Id, (S: Shape) => Generator<void>> = {
  *duck(S) {
    const c = new Clay(2.3, 4); c.egg([-3, 18, 0], [32, 17.5, 21.5], { k: 7 }); c.egg([-28, 27, 0], [13, 6, 9], { f: [-1, 0.75, 0], k: 8 }); c.bar([13, 26, 0], [16, 42, 0], 12.5, 10, 8); c.egg([16, 46.5, 0], [13.8, 13.3, 12.6], { k: 4 }); for (const s of [1, -1]) c.egg([-7, 23, s * 18.5], [18, 9.5, 5.2], { f: [1, -0.16, 0], k: 1.6 });
    c.egg([-3, -4, 0], [60, 5.2, 60], { cut: true, k: 1 }); yield* c.skin(S, YOLK, 0, { deep: 0.45 });
    const b = new Clay(1.25, 1.5); b.egg([32, 43.6, 0], [8.2, 2.5, 7.6], { f: [1, 0.16, 0] }); b.egg([31, 40.9, 0], [6.4, 1.8, 6], { f: [1, -0.1, 0] }); yield* b.skin(S, BILL, 0, { deep: 0.6 });
    for (const s of [1, -1]) { S.ball(25.4, 50.4, s * 8.1, 1.6, 2.1, 1.3, 12, 0x2a1c14, 2); S.ball(26.4, 51.6, s * 9.1, 0.55, 0.6, 0.4, 7, 0xfff8e8, 2); }
  },
  *dog(S) {
    const c = new Clay(2.4, 3); for (const s of [1, -1]) c.limb([[-34, 12, s * 10.5], [0, 11, s * 11.5], [34, 12, s * 10.5]], [10, 11.2, 10], 5); c.limb([[-32, 8, 0], [32, 8, 0]], [8, 8], 6); c.egg([0, -5, 0], [80, 5.6, 40], { cut: true, k: 1 }); yield* c.skin(S, PALE, 0, { deep: 0.6 });
    const b = new Clay(2.1, 1); b.limb([[-46, 24, 0], [-24, 21.5, 0], [0, 21, 0], [24, 21.5, 0], [46, 24, 0]], [7.2, 8.2, 8.4, 8.2, 7.2], 2); yield* b.skin(S, CHERRY, 0, { deep: 0.4 });
    const p = Array.from({ length: 45 }, (_, i) => { const x = -36 + (i / 44) * 72, z = sin(i * 0.93) * 4.1, m = 21 + 2.4 * (x / 46) ** 2; return [x, m + Math.sqrt(max(0, 8.5 * 8.5 - z * z)) + 0.4, z]; }); S.tube(p, p.map(() => 1.35), 8, 0xe3a92a); yield;
  },
  *ball(S) {
    const n = 34; S.ball(0, 26, 0, 26, 26, 26, n, 0xe9d3ab); yield;
    // The seam of a real one, and stitches across it every few metres.
    const at = (t: number) => [0.74 * cos(t) + 0.26 * cos(3 * t), 2 * Math.sqrt(0.74 * 0.26) * sin(2 * t), 0.74 * sin(t) - 0.26 * sin(3 * t)], N = 132;
    for (let i = 0; i < N; i++) { const p = at((i / N) * 2 * PI), q = at(((i + 1) / N) * 2 * PI), t = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(t[0], t[1], t[2]), s = [p[1] * t[2] - p[2] * t[1], p[2] * t[0] - p[0] * t[2], p[0] * t[1] - p[1] * t[0]].map((v) => v / l), P = (u: number, v: number, r: number) => { const o = [0, 1, 2].map((k) => p[k] + t[k] * u + s[k] * v), m = Math.hypot(o[0], o[1], o[2]); return [(o[0] / m) * r, 26 + (o[1] / m) * r, (o[2] / m) * r]; };
      S.beam(P(0, 0, 26.05), P(1, 0, 26.05), 0.5, 0x6b4a34); for (const d of [1, -1]) S.beam(P(0.1, d * 0.012, 26.25), P(0.75, d * 0.085, 26.2), 0.85, CHERRY); if (i % 40 === 0) yield; }
  },
  *queen(S) {
    lathe(S, [[0, 0], [16.5, 0], [17, 2], [17, 4.5], [15.4, 6], [15.4, 7], [16, 8.4], [14, 10.5], [10.8, 13], [9.4, 17], [7.6, 24], [6.6, 33], [6.7, 41], [8, 45], [12.6, 46.5], [13, 48], [12, 49.2], [8.4, 50], [8.2, 51.5], [9.4, 55], [11.4, 62], [12.6, 66], [11.6, 66.4], [9.6, 65], [4, 68.5], [0, 69.4]], 36, WALNUT); yield;
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; S.ball(cos(a) * 12, 67.2, sin(a) * 12, 2.1, 2.3, 2.1, 9, WALNUT); } S.ball(0, 72.2, 0, 3.8, 3.8, 3.8, 14, WALNUT); yield;
  },
  *umbrella(S) {
    lathe(S, [[0, 0], [13, 0], [13.4, 1.6], [12, 3.6], [3.4, 4.6], [1.9, 6.4], [1.7, 48], [1.7, 66]], 24, WALNUT); yield;
    const n = 8, m = 6, R = 38, P = (i: number, j: number, u: number, d = 0) => { const f = j / m, a0 = (i / n) * 2 * PI, a1 = ((i + 1) / n) * 2 * PI, r = R * sin(f * 1.24) / sin(1.24) - d, y = 69 - 22 * (1 - cos(f * 1.24)) / (1 - cos(1.24)) - d, a = a0 + (a1 - a0) * u, sag = 1 - 0.075 * f * (1 - (2 * u - 1) ** 2); return [cos(a) * r * sag, y + (1 - (2 * u - 1) ** 2) * 1.6 * f * f, sin(a) * r * sag]; };
    for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) for (const u of [0, 0.25, 0.5, 0.75]) { const c = i % 2 ? 0xe9d2a4 : 0x2f6f7f; S.quad(P(i, j + 1, u), P(i, j, u), P(i, j, u + 0.25), P(i, j + 1, u + 0.25), c); S.quad(P(i, j + 1, u + 0.25, 0.9), P(i, j, u + 0.25, 0.9), P(i, j, u, 0.9), P(i, j + 1, u, 0.9), c); if (j === m - 1) S.quad(P(i, m, u + 0.25), P(i, m, u + 0.25, 0.9), P(i, m, u, 0.9), P(i, m, u), c, 0, true); } const a = (i / n) * 2 * PI; S.beam([cos(a) * 1.6, 45, sin(a) * 1.6], [cos(a) * 21, 60.6, sin(a) * 21], 0.8, WALNUT); }
    S.ball(0, 70, 0, 2, 2.2, 2, 10, WALNUT); yield;
  },
  *boot(S) {
    const c = new Clay(2.2, 3); c.limb([[-15, 10, 0], [-15, 32, 0], [-14, 60, 0]], [12, 11.2, 13], 7); c.egg([8, 11, 1], [27, 9.6, 11.6], { f: [1, -0.03, 0.05], k: 9 }); c.egg([22, 9.5, 1.6], [13, 9, 11.8], { k: 6 }); c.egg([-17, 9, 0], [11, 9, 10.6], { k: 6 }); c.egg([-14, 66, 0], [9.6, 9, 9.6], { cut: true, k: 1.6 }); c.egg([0, -3, 0], [70, 6.6, 40], { cut: true, k: 1 }); yield* c.skin(S, 0x8a5230, 0, { deep: 0.62 });
    // Sole, heel, laces and a loop to pull it on by.
    const sole = (y0: number, y1: number, k: number, x0: number, x1: number) => { const n = 30, p = (i: number, y: number) => { const a = (i / n) * 2 * PI, x = 3 + cos(a) * 34, w = 12.5 + 2.2 * cos(a) - 1.8 * cos(2 * a); return [min(x1, max(x0, x)), y, 1 + sin(a) * w * k]; }, mid = (x0 + x1) / 2; for (let i = 0; i < n; i++) { S.quad(p(i + 1, y0), p(i, y0), p(i, y1), p(i + 1, y1), 0x4a2d1b); S.tri([mid, y1, 1], p(i + 1, y1), p(i, y1), 0x4a2d1b); } }; sole(2.6, 5.6, 1, -31, 37); sole(0, 2.7, 0.97, -31, -9); sole(0, 2.7, 0.97, 2, 35);
    for (let i = 0; i < 6; i++) { const y = 25 + i * 5.2, x = -2.4 + (i === 0 ? 3.4 : 0) + i * 0.32; for (const s of [1, -1]) S.beam([x, y, s * 4.4], [x + 0.3, y + 4.4, -s * 4.4], 1.25, PALE); } S.tube([[-27, 55, 0], [-29.4, 60, 0], [-28.6, 65.5, 0], [-26, 62, 0]], [1.1, 1.1, 1.1, 1.1], 7, PALE); yield;
  },
};

/** Rings of the tree it was cut from, as thick as a truck, and a coat of thin old paint. `P` in metres of the city. */
const GRAIN = /* glsl */ `vec3 wooden(vec3 b, vec3 q, vec3 m, out float line) {
  vec3 u = q + 1.6 * vec3(vnoise(q.yz * 0.11), vnoise(q.xz * 0.13 + 7.0), vnoise(q.xy * 0.12 + 3.0)); float r = length(u.zy * vec2(1.0, 0.92) - vec2(9.0, -31.0)) / 2.7, w = max(fwidth(r), 1e-4), f = fract(r);
  line = mix(smoothstep(0.0, 0.55, f) * smoothstep(1.0, 0.86, f), 0.6, smoothstep(0.4, 1.0, w)); float fine = vnoise(vec2(q.x * 0.35, (q.y + q.z) * 5.0));
  vec3 c = b * mix(vec3(0.66, 0.60, 0.54), vec3(1.10), line) * (0.90 + 0.18 * fine); float worn = smoothstep(0.66, 0.80, vnoise(q.xy * 0.16 + q.z * 0.12) * 0.7 + 0.3 * vnoise(q.zy * 0.9)); return mix(c, vec3(0.62, 0.44, 0.25) * mix(0.72, 1.1, line), worn * 0.55); }`;
const MAT = { big: null as THREE.Material | null };
const big = () => (MAT.big ??= lambert({ name: 'bigwood', vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vQ, vM;', vBegin: 'vCol = pcol; vQ = position; vM = normal;', fHead: `varying vec4 vCol;\nvarying vec3 vQ, vM;\n${GRAIN}`,
  color: 'int k = int(vCol.a * 255.0 + 0.5); float line; vec3 b = pow(vCol.rgb, vec3(2.2)); if (k == 0) { diffuseColor.rgb = weathered(wooden(b, vQ, vM, line), n, w, 0.9); glow = skyAt(reflect(-V, n)) * 0.05 * pow(1.0 - abs(dot(n, V)), 3.0); } else if (k == 2) { diffuseColor.rgb = b; glow = skyAt(reflect(-V, n)) * (0.03 + 0.25 * pow(1.0 - abs(dot(n, V)), 3.0)); } else { diffuseColor.rgb = b * 0.4; glow = vec3(1.0, 0.07, 0.04) * uNight * (0.25 + 2.2 * pow(0.5 + 0.5 * sin(uTime * 2.1), 3.0)); } glow += diffuseColor.rgb * vec3(1.0, 0.66, 0.36) * 0.10 * uNight * smoothstep(0.5, -0.8, n.y);' }));
const SHAPES = new Map<Id, THREE.BufferGeometry>();
/** The shape of a thing, a little at a time. It is made once. */
export function* carve(id: Id): Generator<void, THREE.BufferGeometry> {
  const got = SHAPES.get(id); if (got) return got;
  const S = new Shape(), t = thing(id); yield* CARVE[id](S); const [x, y, z] = t.top; S.cyl(x, z, y - 1, y + 2.2, 0.5, 0.4, 6, 0x3a3230, 2); S.ball(x, y + 3, z, 1.2, 1.2, 1.2, 9, 0xd0342a, 3);
  const G = S.done(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(G.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(G.nrm, 4, true)); g.setAttribute('pcol', new THREE.BufferAttribute(G.col, 4, true)); g.setIndex(new THREE.BufferAttribute(G.idx, 1)); g.userData.shared = true; SHAPES.set(id, g); return g;
}
export const outside = (g: THREE.BufferGeometry) => { const m = new THREE.Mesh(g, big()); m.castShadow = m.receiveShadow = true; return m; };
/** The same on the shelf, in a hand and on the table. */
export const toy = (g: THREE.BufferGeometry) => new THREE.Mesh(g, cosy('toy', { vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vQ, vM;', vertex: 'vCol = pcol; vQ = position; vM = normal;', fHead: `varying vec4 vCol;\nvarying vec3 vQ, vM;\n${GRAIN}`, color: 'int k = int(vCol.a * 255.0 + 0.5); float line; c = pow(vCol.rgb, vec3(2.2)); if (k == 0) { c = wooden(c, vQ, vM, line); gloss = 0.22; } else if (k == 2) gloss = 0.8; else glow = c * uNight;' }));
