import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { CLOTH, Flesh, METAL, mix, PAPER, PLAIN, WAX, WICK, type Hang, type V3 } from './flesh';
import { BONES } from './rat';
import { CAST, COIN, GUESTS, HARP, PRINT, SIZE } from './plot';
import { CANDLES, GLOW, Skin } from './skin';

const { sin, cos, PI, abs, max, min } = Math;
/** Numbers of the bones behind those of the cast. */
let n = CAST * BONES; const some = (k: number) => { const a = n; n += k; return a; };
export const BONE = { candle: some(GUESTS), cap: some(2), harp: some(1), coin: some(1), box: some(1), lid: some(1), bow: some(1), rind: some(1), bundle: some(1), gift: some(1), rice: some(GUESTS), roll: some(1), one: some(1) } as const;
export const ALL = n;
const only = (b: number): Hang => [b, b, 0];

export const bottleCap = (S: Flesh, b: number) => { S.base = 0; S.tablet([0, 0, 0], 1.3, 0.62, 21, (_p, m, _i, a) => (m[1] > 0.7 ? 0xc8342c : Math.floor(a * 42) % 2 ? 0xd9b04a : 0xa87f28), METAL, only(b), 1.12); S.ball([0, 0.63, 0], [0.5, 0.06, 0.5], 8, 2, 0xf1e3b0, METAL, only(b)); };

/** Candles, harmonica, coin, parcel, rice: in centimetres around a place of their own. */
export function props(S: Flesh) {
  S.base = 0;
  for (let j = 0; j < GUESTS; j++) { // a birthday candle with a spiral on it, in a drop of its own wax
    const b = only(BONE.candle + j), c = [0xf0a3b4, 0x8fbfe0, 0xf6d97a, 0xa9d49a, 0xf3efe6][j % 5];
    S.loft([[0, 0.62], [0.12, 0.45], [0.2, 0.27], [2, 0.25], [4, 0.25], [6.2, 0.25], [6.4, 0.18]].map(([y, w]) => ({ at: [0, y, 0] as V3, w, d: w, on: b })), 7, (p, _m, _i, a) => (((a * 7 + p[1] * 1.6) % 3.5) < 1.2 && p[1] > 0.25 ? 0xfdfaf2 : c), WAX); S.box([0, 6.6, 0], [0.09, 0.5, 0.09], 0x2a1c14, PLAIN, b); S.box([0, 6.9, 0], [0.1, 0.12, 0.1], 0xff7a2a, WICK, b);
  }
  for (const i of [0, 1]) bottleCap(S, BONE.cap + i); bottleCap(S, BONE.gift);
  { // the harmonica: ten holes each way, a brass comb between two covers that shine
    const b = only(BONE.harp), L = HARP.long * 100, h = HARP.tall * 100; S.box([L / 2, h / 2, 0], [L, 0.62, 3.1], 0x6b2f22, PLAIN, b); for (const s of [1, -1]) S.box([L / 2, h / 2 + s * 0.42, 0], [L, 0.2, 3.2], 0xc9a24a, METAL, b);
    for (const s of [1, -1]) { const y = h / 2 + s * 0.52, H = h / 2 - 0.53, R = (x: number, k: number) => ({ at: [x, y + (s * H * k) / 2, 0] as V3, w: 1.45, d: (H * k) / 2, u: [0, (H * k) / 2, 0] as V3, v: [0, 0, 1.45 * (0.8 + 0.2 * k)] as V3, on: b }); S.loft([R(0.7, 0.3), R(1.5, 1), R(L / 2, 1), R(L - 1.5, 1), R(L - 0.7, 0.3)], 10, 0xd3d6da, METAL, { along: 'x' }); }
    for (let k = 0; k < 11; k++) S.box([1.9 + k * 2.2, h / 2, 1.56], [0.9, 0.44, 0.04], 0x120c0a, PLAIN, b); for (const x of [0.45, L - 0.45]) S.ball([x, h / 2 + 0.55, 0], [0.2, 0.1, 0.2], 6, 2, 0xe6c66a, METAL, b);
  }
  { // your coin, polished: a rim with notches, a rat's head on the one side and a star on the other
    const b = only(BONE.coin), r = COIN.r * 100, h = COIN.thick * 100, g = 0xe9c25a; S.loft([[-0.5, 0], [-0.5, 0.9], [-0.42, 1], [0.42, 1], [0.5, 0.9], [0.5, 0]].map(([y, w]) => ({ at: [0, y * h, 0] as V3, w: w * r, d: w * r, on: b })), 30, (_p, m, _i, a) => (abs(m[1]) < 0.5 && Math.floor(a * 60) % 2 ? 0xb88a30 : g), METAL);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 2 * PI; S.box([cos(a) * r * 0.86, h * 0.5, sin(a) * r * 0.86], [0.1, 0.07, 0.1], 0xc79a3a, METAL, b, -a); }
    S.ball([-0.2, h * 0.5, 0], [0.95, 0.10, 0.75], 10, 2, 0xd3a646, METAL, b); S.ball([0.75, h * 0.5, 0.1], [0.62, 0.09, 0.4], 8, 2, 0xd3a646, METAL, b); S.ball([-0.75, h * 0.5, -0.62], [0.5, 0.08, 0.5], 8, 2, 0xc79a3a, METAL, b);
  }
  { // the parcel: brown paper, a bow, and in it a rind of cheese
    const b = only(BONE.box), paper = 0xb98d5c; S.box([0, 1.7, 0], [6.4, 3.4, 5], paper, PAPER, b); S.box([0, 1.7, 0], [6.46, 3.44, 0.7], 0xc02f36, CLOTH, b);
    const l = only(BONE.lid); S.box([0, 0.3, 0], [6.7, 0.7, 5.3], mix(paper, 0xffffff, 0.12), PAPER, l);
    const w = only(BONE.bow); S.box([0, 0.02, 0], [6.8, 0.06, 0.7], 0xc02f36, CLOTH, w); S.box([0, 0.03, 0], [0.7, 0.06, 5.4], 0xc02f36, CLOTH, w); for (const s of [1, -1]) { S.loft([{ at: [0, 0.4, 0], w: 0, d: 0, u: [0, 0.1, 0], v: [0.3, 0, 0], on: w }, { at: [s * 0.5, 1.3, s * 1.3], w: 0, d: 0, u: [0, 0.75, 0], v: [0.5, 0, 0], on: w }, { at: [s * 0.5, 0.95, s * 2.1], w: 0, d: 0, u: [0, 0.45, 0], v: [0.4, 0, 0], on: w }, { at: [s * 0.4, 0.6, s * 2.3], w: 0, d: 0, on: w }], 7, 0xd8404a, CLOTH); S.flat([[s * 0.3, 0.25, 0], [s * 0.9, 0.2, 0], [s * 2.6, -0.05, -s * 1.9], [s * 2.0, 0.0, -s * 2.1]], 0xc02f36, CLOTH, w); }
    const q = only(BONE.rind), A: V3[] = []; for (let k = 0; k <= 10; k++) { const a = -1.2 + (k / 10) * 2.4; A.push([cos(a), sin(a), k]); } for (let k = 0; k < 10; k++) { const [a, c] = [A[k], A[k + 1]], P = (u: V3, r: number, y: number): V3 => [u[0] * r - 2.6, y, u[1] * r]; S.flat([P(a, 4.2, 0), P(a, 4.2, 1.5), P(c, 4.2, 1.5), P(c, 4.2, 0)], 0xc4392c, WAX, q, false); S.flat([P(a, 3.2, 1.5), P(c, 3.2, 1.5), P(c, 4.2, 1.5), P(a, 4.2, 1.5)], 0xf3cf6a, WAX, q); S.flat([P(a, 3.2, 0), P(c, 3.2, 0), P(c, 3.2, 1.5), P(a, 3.2, 1.5)], k % 3 === 1 ? 0xd9a83c : 0xf0c659, WAX, q); }
  }
  { const b = only(BONE.bundle); S.loft([[-8.4, 1.5], [-8.2, 2.3], [-5, 3.1], [-1.5, 3.2], [1.2, 2.9], [2.0, 2.3]].map(([x, w], i) => ({ at: [x, 0, 0] as V3, w: w * (1 + 0.05 * (i % 2)), d: w, on: b })), 12, (_p, _m, i, a) => (Math.floor(a * 12 + i * 2.3) % 5 ? 0xfbf7ef : 0xe9e2d6), PAPER, { along: 'x', both: true }); }
  for (let j = 0; j < GUESTS; j++) S.ball([0, 0, 0], [0.42, 0.13, 0.13], 5, 3, 0xfffdf4, WAX, only(BONE.rice + j));
  { const b = only(BONE.roll); S.loft([{ at: [0, 0, -4.8], w: 0, d: 0, on: b }, ...[-4.8, 4.8].map((z) => ({ at: [0, 0, z] as V3, w: 0, d: 0, u: [1, 0, 0] as V3, v: [0, 1, 0] as V3, on: b })), { at: [0, 0, 4.8], w: 0, d: 0, on: b }], 14, (_p, m, _i, a) => (abs(m[2]) > 0.6 && Math.floor(a * 28) % 2 ? 0x9a1c26 : 0xc8202e), CLOTH, { along: 'free' }); }
}

/** Ribbon and train: two cloths that change their shape in every picture. Lengths in centimetres, on the bone `one`, which stays put. */
export class Cloths {
  readonly mesh: THREE.Mesh; private pos: Float32Array; private nrm: Float32Array; private g = new THREE.BufferGeometry();
  private static R = 30; private static L = 14; private static W = 6;
  constructor(skin: Skin) {
    const { R, L, W } = Cloths, F = new Flesh(), b = only(BONE.one), I: number[] = [], grid = (a: number, w: number, l: number) => { for (let i = 0; i < l; i++) for (let j = 0; j < w; j++) { const p = a + i * (w + 1) + j, q = p + w + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } };
    for (let i = 0; i <= R; i++) for (const e of [0, 1, 2, 3]) F.corner([0, 0, 0], [0, 1, 0], e === 0 || e === 3 ? 0xd9a83c : 0xc8202e, CLOTH, b); grid(0, 3, R); for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    for (const s of [0, 1]) { const a = F.v; for (let i = 0; i <= L; i++) for (let j = 0; j <= W; j++) F.corner([0, 0, 0], [0, 1, 0], s ? 0xe6dfd3 : i === L || j === 0 || j === W ? 0xf6dfe4 : 0xfbf7ef, PAPER, b); const k = I.length; grid(a, W, L); if (s) for (let i = k; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; }
    F.idx = I; this.pos = new Float32Array(F.pos); this.nrm = new Float32Array(F.nrm); const g = this.g;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nrm, 3)); g.setAttribute('pcol', new THREE.BufferAttribute(new Uint8Array(F.col), 4, true)); g.setAttribute('hang', new THREE.BufferAttribute(new Float32Array(F.hang), 3)); g.setIndex(I);
    this.mesh = new THREE.Mesh(g, skin.mesh.material as THREE.Material); this.mesh.frustumCulled = false;
  }
  /** The strip on the ground: its middle line, and which way is across. */
  ribbon(line: V3[], across: [number, number]) { const { R } = Cloths; for (let i = 0; i <= R; i++) { const p = line[min(line.length - 1, i)], w = [-4.6, -4.2, 4.2, 4.6]; for (let e = 0; e < 4; e++) { const o = (i * 4 + e) * 3; this.pos[o] = p[0] * 100 + across[0] * w[e]; this.pos[o + 1] = p[1] * 100 + 0.06 * sin(i * 1.7 + e); this.pos[o + 2] = p[2] * 100 + across[1] * w[e]; } } }
  /** From the bride's back to the paws that carry it, sagging in between. `line` goes along the middle, `wide` is half its width there. Metres. */
  train(line: V3[], wide: number[], side: [number, number][], t: number, on: boolean) {
    const { R, L, W } = Cloths, a = (R + 1) * 4, m = (L + 1) * (W + 1), P = this.pos, N = this.nrm;
    for (let i = 0; i <= L; i++) for (let j = 0; j <= W; j++) { const u = (i / L) * (line.length - 1), k = min(line.length - 2, Math.floor(u)), f = u - k, q = [0, 1, 2].map((e) => line[k][e] + (line[k + 1][e] - line[k][e]) * f), v = (j / W) * 2 - 1, w = wide[k] + (wide[k + 1] - wide[k]) * f, o = (a + i * (W + 1) + j) * 3, drop = 0.42 * w * v * v, wave = 0.0035 * sin(j * 2.1 + i * 0.9 + t * 6) * min(1, i / 3); for (const s of [0, 1]) { const c = o + s * m * 3; P[c] = on ? (q[0] + side[k][0] * w * v) * 100 : 0; P[c + 1] = on ? max(0.15, (q[1] - drop + wave) * 100) - s * 0.03 : -500; P[c + 2] = on ? (q[2] + side[k][1] * w * v) * 100 : 0; } }
    for (let i = 0; i <= L; i++) for (let j = 0; j <= W; j++) { const g = (x: number, y: number) => (a + min(L, max(0, x)) * (W + 1) + min(W, max(0, y))) * 3, p = g(i + 1, j), q = g(i - 1, j), r = g(i, j + 1), s = g(i, j - 1), x = [P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]], y = [P[r] - P[s], P[r + 1] - P[s + 1], P[r + 2] - P[s + 2]]; let c = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...c) || 1, d = c[1] < 0 ? -1 : 1; c = c.map((e) => (e / l) * d); const o = g(i, j); for (let e = 0; e < 3; e++) { N[o + e] = c[e]; N[o + m * 3 + e] = -c[e]; } }
    this.g.getAttribute('position').needsUpdate = this.g.getAttribute('normal').needsUpdate = true;
  }
}

/** The print from very near: how deep it is, painted as a height. Everything in centimetres around the middle, the nose at +x. */
function dent() {
  const c = document.createElement('canvas'), N = 512, U = N / 44; c.width = c.height = N; const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.translate(N / 2 - 3.4 * U, N / 2); x.scale(U * 0.92, U); x.lineCap = x.lineJoin = 'round';
  const k = SIZE[0], shape = (more: number, col: string) => {
    x.strokeStyle = x.fillStyle = col; const oval = (a: number, b: number, w: number, h: number) => { x.beginPath(); x.ellipse(a, b, w + more, h + more, 0, 0, 7); x.fill(); }, line = (w: number, ...p: number[]) => { x.lineWidth = (w + more) * 2; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
    oval(-1.2 * k, 0, 5.4 * k, 3.1 * k); oval(3.6 * k, 0, 3.6 * k, 2.3 * k); oval(8.6 * k, 0, 2.7 * k, 2.0 * k); x.beginPath(); x.moveTo(9 * k, -1.8 * k - more); x.quadraticCurveTo(13.0 * k, -0.7 * k, 13.2 * k + more, 0); x.quadraticCurveTo(13.0 * k, 0.7 * k, 9 * k, 1.8 * k + more); x.fill();
    for (const s of [1, -1]) { oval(8.0 * k, s * 2.5 * k, 1.2 * k, 1.1 * k); line(0.7, 3.4 * k, s * 1.6 * k, 5.6 * k, s * 4.6 * k); line(0.9, -4.2 * k, s * 1.6 * k, -8.4 * k, s * 3.6 * k); for (const f of [-1, 0, 1]) { line(0.22, 5.6 * k, s * 4.6 * k, (6.9 - abs(f) * 0.2) * k, s * (5.3 + f * 0.6) * k); line(0.24, -8.4 * k, s * 3.6 * k, (-10.2 + abs(f) * 0.2) * k, s * (4.2 + f * 0.6) * k); } }
    x.lineWidth = (0.55 + more) * 2; x.beginPath(); x.moveTo(-6 * k, 0); x.bezierCurveTo(-10 * k, 1.8, -12.5 * k, -2.6, -17 * k, 0.6); x.stroke();
  };
  for (let i = 7; i >= 0; i--) { const v = Math.round(255 * (1 - i / 8) ** 0.8); shape(i * 0.085 - 0.1, `rgb(${v},${v},${v})`); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; return t;
}

/** The piece of sidewalk in front of the lens: sand, pebbles, hairline cracks, a joint, and the print as a real hollow. It lies a hair above the drawn sidewalk and fades into it. Only there during the show. */
export function slab(level: (x: number, z: number) => number, [x0, z0, x1, z1]: number[]) {
  const nx = 15, nz = 13, pos: number[] = [], idx: number[] = [], edge: number[] = [], g = new THREE.BufferGeometry();
  for (let i = 0; i <= nz; i++) for (let j = 0; j <= nx; j++) { const x = x0 + ((x1 - x0) * j) / nx, z = z0 + ((z1 - z0) * i) / nz, m = min(x - x0, x1 - x, z - z0, z1 - z); pos.push(x, level(x, z), z); edge.push(min(1, m / 0.28)); }
  for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) { const a = i * (nx + 1) + j, b = a + nx + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1)); g.setIndex(idx); g.computeVertexNormals();
  const map = dent(), m = lambert({
    name: 'wedding-slab', uniforms: { uDent: { value: map }, uTurn: { value: new THREE.Vector2(cos(PRINT.yaw), sin(PRINT.yaw)) }, ...GLOW }, vHead: 'attribute float edge; varying float vEdge; varying vec3 vAt;', vBegin: 'vEdge = edge; vAt = position;',
    fHead: `varying float vEdge; varying vec3 vAt; uniform sampler2D uDent; uniform vec2 uTurn;\n${CANDLES}\nfloat deep(vec2 p) { vec2 q = vec2(p.x * uTurn.x - p.y * uTurn.y, p.x * uTurn.y + p.y * uTurn.x) / 0.44; return abs(q.x) < 0.5 && abs(q.y) < 0.5 ? texture2D(uDent, vec2(0.5 + q.x, 0.5 - q.y)).r : 0.0; }\nfloat grit(vec2 p) { return vnoise(p * 55.0) * 0.5 + vnoise(p * 170.0) * 0.32 + vnoise(p * 420.0) * 0.18; }`,
    color: /* glsl */ `vec2 p = vAt.xz; float px = max(fwidth(p.x), fwidth(p.y)), fine = 1.0 - smoothstep(0.0012, 0.006, px), h = deep(p), e = 0.0016;
      vec2 dd = vec2(deep(p + vec2(e, 0.0)) - deep(p - vec2(e, 0.0)), deep(p + vec2(0.0, e)) - deep(p - vec2(0.0, e))) * 0.0075 / (2.0 * e);
      float g0 = grit(p), b = 0.0009; vec2 gg = vec2(grit(p + vec2(b, 0.0)) - g0, grit(p + vec2(0.0, b)) - g0) * 0.9 * fine;
      float crack = abs(p.x * 0.55 + p.y * 0.35 + 0.42 + 0.16 * (vnoise(p * 3.1 + 4.0) - 0.5) + 0.05 * (vnoise(p * 17.0) - 0.5) + 0.012 * (vnoise(p * 90.0) - 0.5)), line = (1.0 - smoothstep(0.0006, 0.0022 + px, crack)) * smoothstep(0.25, 0.6, vnoise(p * 5.0 + 9.0));
      n = normalize(vec3(dd.x - gg.x, 1.0, dd.y - gg.y));
      vec2 pc = floor(p * 95.0); float peb = h21(pc), pd = length(fract(p * 95.0) - 0.5 - 0.25 * vec2(h21(pc + 7.0) - 0.5, h21(pc + 3.0) - 0.5));
      vec3 c = vec3(0.40, 0.385, 0.355) * (0.80 + 0.34 * vnoise(p * 3.1) + 0.30 * (g0 - 0.5)); c = mix(c, mix(vec3(0.25, 0.22, 0.20), vec3(0.58, 0.54, 0.48), h21(pc + 11.0)), step(0.80, peb) * (1.0 - smoothstep(0.24, 0.32 + px * 60.0, pd)) * 0.55 * fine);
      c *= 1.0 - 0.6 * line; c *= 1.0 - h * (0.34 + 0.2 * vnoise(p * 60.0));
      vec3 lit = vec3(0.0); for (int i = 0; i < 5; i++) if (uCand[i].w > 0.0) lit += candle(uCand[i], vec3(p.x, vAt.y - h * 0.007, p.y), n, 0.10, 0.022) * (1.0 - 0.45 * h * (1.0 - h) * 2.0);
      glow += c * lit * 0.9 + c * vec3(0.55, 0.68, 1.0) * uCold * 0.16; diffuseColor.rgb = mix(weathered(c, n, w, 1.0), c, smoothstep(0.1, 0.7, h)) * uDim; /* somebody has swept it */ diffuseColor.a = smoothstep(0.0, 1.0, vEdge);`,
  }, { transparent: true, depthWrite: false });
  m.userData.own = true; const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.renderOrder = 1; o.frustumCulled = false; const free = () => { map.dispose(); }; return { mesh: o, free };
}

/** Everything that only glows: flames, the smoke of those that went out, two green eyes; and the soft dark spot under whoever stands there. One draw call each. */
export class Sparks {
  readonly mesh: THREE.Mesh; private a: Float32Array; private b: Float32Array; private g = new THREE.InstancedBufferGeometry(); private i = 0;
  constructor(readonly most: number, dark: boolean) {
    const g = this.g; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dark ? [-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1] : [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new Float32Array(most * 4); this.b = new Float32Array(most * 4); g.setAttribute('put', new THREE.InstancedBufferAttribute(this.a, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('how', new THREE.InstancedBufferAttribute(this.b, 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: dark ? THREE.NormalBlending : THREE.AdditiveBlending, toneMapped: false, polygonOffset: dark, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
      vertexShader: dark ? 'attribute vec4 put, how; varying vec2 v; varying float k; void main() { v = position.xz; k = how.x; float c = cos(how.z), s = sin(how.z); vec2 q = position.xz * vec2(put.w, put.w * how.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(put.x + q.x * c + q.y * s, put.y, put.z - q.x * s + q.y * c, 1.0); }'
        : `attribute vec4 put, how; varying vec2 v; varying vec4 h; void main() { v = position.xy; h = how; vec4 m = modelViewMatrix * vec4(put.xyz, 1.0); vec3 up = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), r = vec3(1.0, 0.0, 0.0); if (how.x > 0.5) up = vec3(0.0, 1.0, 0.0); m.xyz += (r * position.x + up * position.y) * put.w; gl_Position = projectionMatrix * m; }`,
      fragmentShader: dark ? 'varying vec2 v; varying float k; void main() { float r = dot(v, v); if (r > 1.0) discard; float d = 1.0 - r; gl_FragColor = vec4(0.0, 0.0, 0.0, k * d * d); }'
        : /* glsl */ `varying vec2 v; varying vec4 h; // kind, strength, seed, time
        void main() { float d = length(v); vec3 c = vec3(0.0);
          if (h.x < 0.5) { // a flame: blue at the wick, white in the middle, and a glow around it. The flame itself is a fifth of the picture
            float f = sin(h.w * 11.0 + h.z * 7.0) * 0.5 + sin(h.w * 23.0 + h.z * 3.0) * 0.3; vec2 q = v * 5.0; q.x += f * 0.10 * (q.y + 1.0); float y = (q.y + 1.0) / (2.4 + 0.22 * f), w = 0.52 * sqrt(max(0.0, y)) * (1.0 - y) * 1.75;
            float e = y > 0.0 && y < 1.0 ? smoothstep(1.0, 0.35, abs(q.x) / max(w, 0.01)) : 0.0; c += mix(vec3(0.25, 0.35, 1.0) * 0.6, mix(vec3(1.0, 0.86, 0.52) * 1.5, vec3(1.0, 0.55, 0.14) * 1.2, smoothstep(0.35, 0.95, y)), smoothstep(0.02, 0.22, y)) * e;
            c += vec3(1.0, 0.50, 0.17) * (0.17 * exp(-d * d * 14.0) + 0.045 * exp(-d * d * 3.5)) * (1.0 + 0.12 * f) * smoothstep(1.0, 0.7, d);
          } else if (h.x < 1.5) { float p = smoothstep(0.55, 0.32, d), s = smoothstep(0.10, 0.17, abs(v.x) + max(0.0, abs(v.y) - 0.34) * 0.8); c = vec3(0.35, 1.0, 0.42) * (p * (0.35 + 0.65 * s) * 1.5 + 0.22 * exp(-d * d * 5.0) * smoothstep(1.0, 0.6, d)); }
          else c = vec3(0.30, 0.31, 0.34) * exp(-d * d * 4.0) * smoothstep(1.0, 0.5, d);
          gl_FragColor = vec4(c * h.y, 1.0);
          #include <colorspace_fragment>
        }` });
    m.userData.own = true; this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = dark ? 2 : 6;
  }
  begin() { this.i = 0; }
  put(x: number, y: number, z: number, size: number, kind: number, level: number, c = 0, d = 0) { if (this.i >= this.most || level <= 0.004) return; const o = this.i++ * 4; this.a.set([x, y, z, size], o); this.b.set([kind, level, c, d], o); }
  end() { this.g.instanceCount = this.i; this.mesh.visible = this.i > 0; this.g.getAttribute('put').needsUpdate = this.g.getAttribute('how').needsUpdate = true; }
}
