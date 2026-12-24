import * as THREE from 'three';
import type { Shape } from '../world/build/shape';
import { ARM, B, Body, BONES, N, PARENT, REST, TALL, type V3 } from './rig';
import { hypot } from './quat';

/** Skins that bend over the skeleton of rig.ts, and the tools to model them.
 *
 *  Every corner belongs to one joint: that is the bone that starts there and the bone it hangs on. Its `share` says how far it goes along with the first of the
 *  two. The shader turns it about the joint by a mix of the two turns, so it keeps its distance to the joint: elbows and knees stay round however far they bend.
 *  That is two bones per corner, three reads from a small texture.
 *
 *  Skins are modelled with the arms held out by SPREAD, which leaves room between arm and trunk and bends well both ways, down and up. */
export const SPREAD = 0.9;

const QX = (a: number): number[] => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
/** Joints that only the skin knows: flaps of cloth that hang from the hips (front and back; right, left and in the middle), and the fingers.
 *  Name, parent, start from the start of the parent in the pose with hanging arms. Everybody has the first eight, only the player the others. */
const both = (n: string, on: string, x: number, y: number, z: number): [string, string, V3][] => [[`${n}R`, `${on}R`, [x, y, z]], [`${n}L`, `${on}L`, [x, y, -z]]];
const h = REST[B.thighR][2], K = { x: 0.0265, y: -0.07 };
const MORE: [string, string, V3][] = [
  ['flapFR', 'hips', [0, 0, h]], ['flapFL', 'hips', [0, 0, -h]], ['flapBR', 'hips', [0, 0, h]], ['flapBL', 'hips', [0, 0, -h]], ['flapF', 'hips', [0, 0, 0]], ['flapB', 'hips', [0, 0, 0]],
  ...both('fingers', 'hand', 0, K.y, 0), ...both('fingersTip', 'fingers', 0, -0.032, 0), ...both('index', 'hand', K.x, K.y, 0), ...both('indexTip', 'index', 0, -0.03, 0), ...both('thumb', 'hand', 0.02, -0.018, -0.006), ...both('thumbTip', 'thumb', 0.026, -0.027, -0.004),
];
const NAMES = [...BONES, ...MORE.map((m) => m[0])];
/** Number of a joint by its name: those of rig.ts and the ones above. */
export const J = Object.fromEntries(NAMES.map((n, i) => [n, i])) as Record<string, number>;
/** How many joints a player and everybody else have. */
export const JOINTS = NAMES.length, PLAIN = N + 8;
const HANGS = NAMES.map((_, i) => (i < N ? Math.max(0, PARENT[i]) : J[MORE[i - N][1]]));
/** Turns of the joints in the pose a skin is modelled in: only the arms are turned, all by the same amount. */
const OUT = NAMES.map((n) => (/^(upper|fore|hand|fingers|index|thumb)/.test(n) ? (n.endsWith('R') ? -SPREAD : SPREAD) : 0));
/** Where the joints are in that pose. */
export const BIND: V3[] = [];
NAMES.forEach((_, i) => {
  const o = i < N ? REST[i] : MORE[i - N][2], p = HANGS[i], a = i ? OUT[p] : 0, c = Math.cos(a), s = Math.sin(a), q: V3 = i ? BIND[p] : [0, 0, 0];
  BIND.push([q[0] + o[0], q[1] + o[1] * c - o[2] * s, q[2] + o[1] * s + o[2] * c]);
});
const UNDO = OUT.map((a) => QX(-a));

/** A point given in the frame of a joint, in the pose the skin is modelled in. */
export function put(j: number, x: number, y: number, z: number): V3 { const a = OUT[j], c = Math.cos(a), s = Math.sin(a), p = BIND[j]; return [p[0] + x, p[1] + y * c - z * s, p[2] + y * s + z * c]; }

// ------------------------------------------------------------------ bending --
/** What the shader reads for one figure: place and turn of every joint. */
export class Bend {
  readonly data: Float32Array;
  /** Turns of the joints beyond rig.ts, against their parents. */
  readonly more = new Float32Array(MORE.length * 4);
  constructor(readonly joints = JOINTS, data?: Float32Array, private from = 0) { this.data = data ?? new Float32Array(joints * 8); for (let i = 3; i < this.more.length; i += 4) this.more[i] = 1; }
  at(from: number) { this.from = from; return this; }

  /** Turn one of the extra joints: by `a` about the axis that runs across the figure (z), and `b` about the one that points ahead (x). */
  turn(j: number, a: number, b = 0) { const o = (j - N) * 4, s = Math.sin(a / 2), c = Math.cos(a / 2), S = Math.sin(b / 2), C = Math.cos(b / 2); this.more[o] = S * c; this.more[o + 1] = -S * s; this.more[o + 2] = C * s; this.more[o + 3] = C * c; }

  /** Take over a solved body. */
  set(b: Body) {
    const D = this.data, o0 = this.from, { p, w } = b;
    for (let i = 0; i < this.joints; i++) {
      const o = o0 + i * 8;
      let X: number, Y: number, Z: number, W: number;
      if (i < N) { const k = i * 3, q = i * 4; D[o] = p[k]; D[o + 1] = p[k + 1]; D[o + 2] = p[k + 2]; X = w[q]; Y = w[q + 1]; Z = w[q + 2]; W = w[q + 3]; } else {
        // Its parent has been written already. There, the turn is one since the modelling pose, and so is the place.
        const u = o0 + HANGS[i] * 8, qx = D[u + 4], qy = D[u + 5], qz = D[u + 6], qw = D[u + 7], a = BIND[i], c = BIND[HANGS[i]], x = a[0] - c[0], y = a[1] - c[1], z = a[2] - c[2], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
        D[o] = D[u] + x + qw * tx + qy * tz - qz * ty; D[o + 1] = D[u + 1] + y + qw * ty + qz * tx - qx * tz; D[o + 2] = D[u + 2] + z + qw * tz + qx * ty - qy * tx;
        // Turn of the parent against the figure is what was written, undone by the modelling pose.
        const g = QXS[i], e = (i - N) * 4, mx = this.more[e], my = this.more[e + 1], mz = this.more[e + 2], mw = this.more[e + 3];
        const ax = qw * g[0] + qx * g[3], ay = qy * g[3] + qz * g[0], az = qz * g[3] - qy * g[0], aw = qw * g[3] - qx * g[0];
        X = aw * mx + ax * mw + ay * mz - az * my; Y = aw * my - ax * mz + ay * mw + az * mx; Z = aw * mz + ax * my - ay * mx + az * mw; W = aw * mw - ax * mx - ay * my - az * mz;
      }
      const u = UNDO[i], s = u[0], c = u[3];
      if (s) { D[o + 4] = W * s + X * c; D[o + 5] = Y * c + Z * s; D[o + 6] = Z * c - Y * s; D[o + 7] = W * c - X * s; } else { D[o + 4] = X; D[o + 5] = Y; D[o + 6] = Z; D[o + 7] = W; }
    }
    return this;
  }
}
const QXS = OUT.map((a) => QX(a));

/** The same as the shader does, for tests and pictures without a browser. */
export function bent(g: THREE.BufferGeometry, D: Float32Array, from = 0, hide = 0) {
  const P = g.getAttribute('position'), M = g.getAttribute('normal'), R = g.getAttribute('rig'), n = P.count, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const j = R.getX(i), a = from + j * 8, b = from + R.getY(i) * 8, w = R.getZ(i) / 255, s = D[a + 4] * D[b + 4] + D[a + 5] * D[b + 5] + D[a + 6] * D[b + 6] + D[a + 7] * D[b + 7] < 0 ? w - 1 : 1 - w;
    let x = D[a + 4] * w + D[b + 4] * s, y = D[a + 5] * w + D[b + 5] * s, z = D[a + 6] * w + D[b + 6] * s, q = D[a + 7] * w + D[b + 7] * s;
    const l = hypot(x, y, z, q); x /= l; y /= l; z /= l; q /= l;
    const turn = (vx: number, vy: number, vz: number, out: Float32Array, ox: number, oy: number, oz: number) => { const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx); out[i * 3] = ox + vx + q * tx + y * tz - z * ty; out[i * 3 + 1] = oy + vy + q * ty + z * tx - x * tz; out[i * 3 + 2] = oz + vz + q * tz + x * ty - y * tx; };
    turn(P.getX(i) - BIND[j][0], P.getY(i) - BIND[j][1], P.getZ(i) - BIND[j][2], pos, D[a], D[a + 1], D[a + 2]); turn(M.getX(i), M.getY(i), M.getZ(i), nrm, 0, 0, 0);
    if ((hide >> R.getW(i)) & 1) pos[i * 3] = NaN;
  }
  return { P: pos, N: nrm };
}

const f = (v: number) => { const s = v.toFixed(5); return s.includes('.') ? s : `${s}.0`; };
/** Vertex shader: `skin(where)` fills pv and nv. `where` is the first texel of the figure. */
export const SKIN = /* glsl */ `
attribute vec4 rig; // joint, what it hangs on, share of the joint in 255ths, region
uniform sampler2D uBend;
const vec3 BIND[${JOINTS}] = vec3[${JOINTS}](${BIND.map((p) => `vec3(${p.map(f).join(', ')})`).join(', ')});
vec3 pv, nv;
vec3 turned(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void skin(ivec2 o) {
  int j = int(rig.x + 0.5) * 2, k = int(rig.y + 0.5) * 2;
  vec4 a = texelFetch(uBend, o + ivec2(j + 1, 0), 0), b = texelFetch(uBend, o + ivec2(k + 1, 0), 0);
  vec4 q = normalize(mix(dot(a, b) < 0.0 ? -b : b, a, rig.z / 255.0));
  pv = texelFetch(uBend, o + ivec2(j, 0), 0).xyz + turned(q, position - BIND[j / 2]);
  nv = turned(q, normal);
}
`;

/** Texture for the bends of many figures: `wide` of them side by side in every row, so that few rows have to be sent. */
export function bends(count: number, joints: number, wide = 1) {
  const rows = Math.max(1, Math.ceil(count / wide)), data = new Float32Array(joints * 2 * wide * rows * 4), t = new THREE.DataTexture(data, joints * 2 * wide, rows, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}

// ---------------------------------------------------------------- modelling --
/** Parts that can be hidden one by one. */
export const PARTS = ['torso', 'head', 'upperR', 'foreR', 'handR', 'upperL', 'foreL', 'handL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL', 'eyes', 'lids'] as const;
export type Part = (typeof PARTS)[number];

/** Joint and share of a corner. */
export type Weight = [joint: number, share: number];
export type Weigh = (p: V3) => Weight;
/** Solid with this joint. */
export const stiff = (j: number): Weigh => () => [j, 1];
export const soft = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Distance to a solid, roughly: negative inside. */
export type Field = (x: number, y: number, z: number) => number;
/** A cone with round ends. */
export function cone(a: V3, b: V3, ra: number, rb: number): Field {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = dx * dx + dy * dy + dz * dz || 1;
  return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(1, Math.max(0, (px * dx + py * dy + pz * dz) / l)); return hypot(px - dx * t, py - dy * t, pz - dz * t) - ra - (rb - ra) * t; };
}
/** Several cones in a row. */
export const chain = (P: V3[], r: number[]): Field => { const c = P.slice(1).map((p, i) => cone(P[i], p, r[i], r[i + 1])); return (x, y, z) => { let d = 1e9; for (const f of c) d = Math.min(d, f(x, y, z)); return d; }; };
/** Solids that melt into each other over `k` metres. */
export const melt = (k: number, ...F: Field[]): Field => (x, y, z) => { let d = F[0](x, y, z); for (let i = 1; i < F.length; i++) { const e = F[i](x, y, z), q = Math.max(0, k - Math.abs(d - e)) / k; d = Math.min(d, e) - q * q * k * 0.25; } return d; };
/** Move a point onto the surface. */
export function onto(F: Field, p: V3, n = 7): V3 {
  const e = 0.0015;
  for (let i = 0; i < n; i++) {
    const d = F(p[0], p[1], p[2]), gx = (F(p[0] + e, p[1], p[2]) - d) / e, gy = (F(p[0], p[1] + e, p[2]) - d) / e, gz = (F(p[0], p[1], p[2] + e) - d) / e, l = Math.max(0.2, gx * gx + gy * gy + gz * gz), k = Math.max(-0.05, Math.min(0.05, d)) / l;
    p[0] -= gx * k; p[1] -= gy * k; p[2] -= gz * k;
    if (Math.abs(d) < 1e-5) break;
  }
  return p;
}

/** Collects the corners and faces of a skin. */
export class Skin {
  readonly pos: number[] = []; readonly nrm: number[] = []; readonly col: number[] = []; readonly rig: number[] = []; readonly idx: number[] = [];
  /** Part of the body that is being modelled now, colour and surface. */
  part: Part = 'torso'; color = 0xffffff; m = 0;
  /** Mirrored things are wound the other way round. */
  flip = false;
  /** A number to write in place of the part, for skins that have things to put on and off instead of parts to hide. */
  zone = -1;
  get n() { return this.pos.length / 3; }

  /** A new corner. Its normal comes later from `smooth`. */
  put(p: V3, [j, w]: Weight) {
    this.pos.push(p[0], p[1], p[2]); this.nrm.push(0, 0, 0);
    this.col.push((this.color >> 16) & 255, (this.color >> 8) & 255, this.color & 255, this.m);
    this.rig.push(j, HANGS[j], Math.round(Math.min(1, Math.max(0, w)) * 255), this.zone < 0 ? PARTS.indexOf(this.part) : this.zone);
    return this.n - 1;
  }
  at(i: number): V3 { return [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]]; }
  ring(P: V3[], w: Weigh) { return P.map((p) => this.put(p, w(p))); }
  tri(a: number, b: number, c: number) { if (a !== b && b !== c && a !== c) { if (this.flip) this.idx.push(a, c, b); else this.idx.push(a, b, c); } }
  /** Four corners, counter-clockwise from outside. */
  quad(a: number, b: number, c: number, d: number) { // along the shorter diagonal, which folds better
    const l = (i: number, k: number) => hypot(this.pos[i * 3] - this.pos[k * 3], this.pos[i * 3 + 1] - this.pos[k * 3 + 1], this.pos[i * 3 + 2] - this.pos[k * 3 + 2]);
    if (l(a, c) <= l(b, d)) { this.tri(a, b, c); this.tri(a, c, d); } else { this.tri(b, c, d); this.tri(b, d, a); }
  }
  /** Skin between two rings with the same number of corners. Seen from outside with `a` below, the corners of both run to the right. */
  band(a: number[], b: number[], round = true) { for (let i = 0, n = a.length; i < (round ? n : n - 1); i++) this.quad(a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]); }
  /** Several rings in a row. */
  bands(R: number[][], round = true) { for (let i = 1; i < R.length; i++) this.band(R[i - 1], R[i], round); return R; }
  /** Close a ring whose corners run counter-clockwise seen from outside, with a corner in the middle that is lifted by `up`. */
  lid(r: number[], p: V3, w: Weight) { const c = this.put(p, w); for (let i = 0; i < r.length; i++) this.tri(r[i], r[(i + 1) % r.length], c); return c; }

  /** Work out the normals of everything added since corner `from`, from the faces since index `face`. */
  smooth(from: number, face: number) {
    const { pos, nrm, idx } = this;
    for (let i = face; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { nrm[k] += x; nrm[k + 1] += y; nrm[k + 2] += z; }
    }
    for (let i = from * 3; i < nrm.length; i += 3) { const l = hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1; nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l; }
  }
  /** Model something of one piece: everything `f` adds gets smooth normals together. */
  piece(part: Part, color: number, m: number, f: () => void) { this.part = part; this.color = color; this.m = m; const v = this.n, i = this.idx.length; f(); this.smooth(v, i); }

  /** Even out corners along the surface of `F`: each moves toward the middle of its neighbours and back onto the surface. */
  relax(F: Field, list: number[], face: number, rounds = 3, k = 0.5) {
    const near = new Map<number, Set<number>>(), set = new Set(list), { pos, idx } = this;
    for (let i = face; i < idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = idx[i + e]; if (set.has(a)) { let s = near.get(a); if (!s) near.set(a, (s = new Set())); s.add(idx[i + ((e + 1) % 3)]); s.add(idx[i + ((e + 2) % 3)]); } }
    for (let r = 0; r < rounds; r++) for (const [a, s] of near) {
      const c: V3 = [0, 0, 0];
      for (const b of s) for (let e = 0; e < 3; e++) c[e] += pos[b * 3 + e] / s.size;
      const p = this.at(a);
      for (let e = 0; e < 3; e++) p[e] += (c[e] - p[e]) * k;
      onto(F, p, 3);
      for (let e = 0; e < 3; e++) pos[a * 3 + e] = p[e];
    }
  }
  /** Weigh corners again after they have moved. */
  weigh(list: number[], w: Weigh) { for (const i of list) { const [j, s] = w(this.at(i)); this.rig[i * 4] = j; this.rig[i * 4 + 1] = HANGS[j]; this.rig[i * 4 + 2] = Math.round(Math.min(1, Math.max(0, s)) * 255); } }

  /** Take over what was drawn with a Shape: in the frame of a joint, or, without one, in the frame of the figure. */
  shape(S: Shape, part: Part, w: Weigh, joint = -1) {
    const g = S.done(), v = this.n, a = joint < 0 ? 0 : OUT[joint], c = Math.cos(a), s = Math.sin(a), k = this.zone < 0 ? PARTS.indexOf(part) : this.zone;
    for (let i = 0; i < g.pos.length / 3; i++) {
      const [x, y, z] = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], p: V3 = joint < 0 ? [x, y, z] : put(joint, x, y, z), [j, q] = w(p), [nx, ny, nz] = [g.nrm[i * 4] / 127, g.nrm[i * 4 + 1] / 127, g.nrm[i * 4 + 2] / 127];
      this.pos.push(...p); this.nrm.push(nx, ny * c - nz * s, ny * s + nz * c);
      this.col.push(g.col[i * 4], g.col[i * 4 + 1], g.col[i * 4 + 2], g.col[i * 4 + 3]);
      this.rig.push(j, HANGS[j], Math.round(Math.min(1, Math.max(0, q)) * 255), k);
    }
    for (const i of g.idx) this.idx.push(v + i);
  }

  /** Every triangle belongs to one part, so that hiding a part leaves clean edges: corners on a border are doubled. */
  private divide() {
    const { rig, idx } = this, copies = new Map<number, number>();
    for (let i = 0; i < idx.length; i += 3) {
      const r = [0, 1, 2].map((k) => rig[idx[i + k] * 4 + 3]);
      if (r[0] === r[1] && r[1] === r[2]) continue;
      const to = r[0] === r[1] || r[0] === r[2] ? r[0] : r[1] === r[2] ? r[1] : r[0];
      for (let k = 0; k < 3; k++) {
        const a = idx[i + k];
        if (rig[a * 4 + 3] === to) continue;
        const key = a * 16 + to;
        let b = copies.get(key);
        if (b === undefined) { b = this.n; copies.set(key, b); for (const [A, n] of [[this.pos, 3], [this.nrm, 3], [this.col, 4], [rig, 4]] as const) for (let e = 0; e < n; e++) A.push(A[a * n + e]); rig[b * 4 + 3] = to; }
        idx[i + k] = b;
      }
    }
  }

  geometry() {
    this.divide();
    const g = new THREE.BufferGeometry(), n = this.n, N8 = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) N8[i * 4 + e] = Math.round(this.nrm[i * 3 + e] * 127);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N8, 4, true));
    g.setAttribute('pcol', new THREE.BufferAttribute(new Uint8Array(this.col), 4, true));
    g.setAttribute('rig', new THREE.BufferAttribute(new Uint8Array(this.rig), 4));
    g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.idx), 1) : new THREE.BufferAttribute(new Uint16Array(this.idx), 1));
    return g;
  }
}

/** Points around an axis: a circle or ellipse about `c`, across `u` and `v`. */
export const around = (n: number, c: V3, u: V3, v: V3, ru: number, rv = ru, from = 0): V3[] => Array.from({ length: n }, (_, i) => { const a = from + (i / n) * Math.PI * 2, C = Math.cos(a) * ru, S = Math.sin(a) * rv; return [c[0] + u[0] * C + v[0] * S, c[1] + u[1] * C + v[1] * S, c[2] + u[2] * C + v[2] * S]; });
/** Height of the hips in the standing figure, which most measures start from. */
export const HIPS = TALL, REACH = ARM.upper + ARM.fore;
