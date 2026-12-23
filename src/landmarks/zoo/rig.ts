import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { split } from './cast';

export type V3 = [number, number, number];

/** Coats, by the alpha code of the vertex colour. Stripes and folds follow the `mark` number of each vertex. */
export const COAT = {
  PLAIN: 0, FUR: 1,
  /** Dark bands on the vertex colour, one per unit of `mark`. The second mark number is how broad they are, 0 to 1. */ STRIPE: 2,
  /** Brown patches with pale seams. The second mark number fades them out. */ PATCH: 3,
  /** Black, tan and white splashes. */ SPLASH: 4,
  /** Large black patches on white. */ COW: 5,
  FEATHER: 6, SHAG: 7,
  /** Bare grey skin with creases. */ HIDE: 8,
  WET: 9, EYE: 10,
  /** Fine pale spots, for seals and deer. */ SPOT: 11,
  /** Painted wood of the carousel. */ PAINT: 12, BRASS: 13,
  /** White front with a black band, and the white arc on the head. */ PENGUIN: 14, PENGUIN_HEAD: 15,
} as const;

/** Added to a coat's code: carved and varnished. */
export const CARVED = 64;

interface Joint { up: number; x: number; y: number; z: number }
/** Which joint a part hangs on. A list slides from one to the next: [joint, ring number]. */
export type Skin = string | [string, number][];
/** x, y, z of the middle, half width, half height above it, and below it if that differs. */
export type Ring = [number, number, number, number, number, number?];
interface LoftOpts {
  /** Colour by position and normal, instead of one colour. */
  paint?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number;
  mark?: (x: number, y: number, z: number, ring: number) => [number, number];
  /** Direction the width is measured in at the first ring. */
  side?: V3;
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Blend two hex colours. */
export const shade = (a: number, b: number, k: number) => { const t = Math.min(1, Math.max(0, k)); return [16, 8, 0].reduce((o, s) => o | (Math.round(mix((a >> s) & 255, (b >> s) & 255, t)) << s), 0); };

/** Share of the full number of sides that new models get. */
let detail = 1;
/** Build something with fewer sides, for looking at from afar. Its joints stay the same. */
export function coarse<T>(k: number, make: () => T): T { const was = detail; detail = k; try { return make(); } finally { detail = was; } }

/** One kind of animal: its skin in the resting pose and the joints that move it. +x forward, +y up, +z right, in metres. */
export class Model {
  readonly pos: number[] = []; readonly nrm: number[] = []; readonly col: number[] = []; readonly rig: number[] = []; readonly mark: number[] = []; readonly idx: number[] = [];
  readonly joints: Joint[] = [];
  readonly id: Record<string, number> = {};

  /** Scales the number of sides: 1 is close-up quality. */
  readonly fine: number;
  constructor(fine = 1) { this.fine = fine * detail; this.joint('root', '', 0, 0, 0); }

  get v() { return this.pos.length / 3; }
  get triangles() { return this.idx.length / 3; }
  private n(k: number) { return Math.max(3, Math.round(k * this.fine)); }

  joint(name: string, up: string, x: number, y: number, z = 0) { this.id[name] = this.joints.length; this.joints.push({ up: up ? this.id[up] : -1, x, y, z }); return this; }

  private hang(skin: Skin, ring: number): [number, number, number] {
    if (typeof skin === 'string') return [this.id[skin], this.id[skin], 0];
    let i = 0;
    while (i < skin.length - 2 && ring > skin[i + 1][1]) i++;
    const [a, ra] = skin[i], [b, rb] = skin[Math.min(i + 1, skin.length - 1)], w = rb > ra ? Math.min(1, Math.max(0, (ring - ra) / (rb - ra))) : 0;
    return [this.id[a], this.id[b], w];
  }

  private vert(p: number[], n: number[], hex: number, coat: number, h: [number, number, number], m: [number, number]) {
    this.pos.push(p[0], p[1], p[2]);
    this.nrm.push(n[0], n[1], n[2]);
    this.col.push((hex >> 16) & 255, (hex >> 8) & 255, hex & 255, coat);
    this.rig.push(h[0], h[1], h[2]);
    this.mark.push(m[0], m[1]);
  }

  /** Smooth skin over a row of ellipses. A ring of size 0 closes the end. */
  loft(skin: Skin, rings: Ring[], sides: number, hex: number, coat = 0, o: LoftOpts = {}) {
    const n = this.n(sides), N = rings.length, P: number[][][] = [], dir: number[][] = [];
    for (let i = 0; i < N; i++) {
      const a = rings[Math.max(0, i - 1)], b = rings[Math.min(N - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
      dir.push(d.map((q) => q / l));
    }
    let s: number[] = o.side ?? (Math.hypot(dir[0][0], dir[0][1]) < 0.05 ? [1, 0, 0] : [0, 0, 1]);
    for (let i = 0; i < N; i++) {
      const u = dir[i], k = s[0] * u[0] + s[1] * u[1] + s[2] * u[2];
      s = [s[0] - k * u[0], s[1] - k * u[1], s[2] - k * u[2]];
      const l = Math.hypot(s[0], s[1], s[2]) || 1;
      s = s.map((q) => q / l);
      const t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], [x, y, z, w, hu, hd = hu] = rings[i], row: number[][] = [];
      for (let e = 0; e < n; e++) { const a = (e / n) * Math.PI * 2, c = Math.cos(a) * w, q = Math.sin(a), h = q * (q > 0 ? hu : hd); row.push([x + s[0] * c + t[0] * h, y + s[1] * c + t[1] * h, z + s[2] * c + t[2] * h]); }
      P.push(row);
    }
    const base = this.v;
    for (let i = 0; i < N; i++) {
      const h = this.hang(skin, i), tip = rings[i][3] < 1e-4;
      for (let e = 0; e <= n; e++) {
        const p = P[i][e % n];
        let nn: number[];
        if (tip) nn = dir[i].map((q) => (i ? q : -q)); else {
          const a = P[i][(e + 1) % n], b = P[i][(e + n - 1) % n], f = P[Math.min(N - 1, i + 1)][e % n], g = P[Math.max(0, i - 1)][e % n], r = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], q = [f[0] - g[0], f[1] - g[1], f[2] - g[2]];
          nn = [q[1] * r[2] - q[2] * r[1], q[2] * r[0] - q[0] * r[2], q[0] * r[1] - q[1] * r[0]];
          const l = Math.hypot(nn[0], nn[1], nn[2]) || 1;
          nn = nn.map((v) => v / l);
          const c = rings[i];
          if (nn[0] * (p[0] - c[0]) + nn[1] * (p[1] - c[1]) + nn[2] * (p[2] - c[2]) < 0) nn = nn.map((v) => -v);
        }
        this.vert(p, nn, o.paint ? o.paint(p[0], p[1], p[2], nn[0], nn[1], nn[2]) : hex, coat, h, o.mark ? o.mark(p[0], p[1], p[2], i) : [0, 0]);
        if (i && e) { const q = base + i * (n + 1) + e, b = q - n - 1; this.idx.push(b - 1, q - 1, q, b - 1, q, b); }
      }
    }
    // Flat ends where the row does not close by itself.
    for (const i of [0, N - 1]) {
      if (rings[i][3] < 1e-4) continue;
      const g = i ? 1 : -1, b = this.v, h = this.hang(skin, i), nn = dir[i].map((q) => q * g);
      for (let e = 0; e < n; e++) { const p = P[i][e]; this.vert(p, nn, o.paint ? o.paint(p[0], p[1], p[2], nn[0], nn[1], nn[2]) : hex, coat, h, o.mark ? o.mark(p[0], p[1], p[2], i) : [0, 0]); }
      for (let e = 1; e + 1 < n; e++) if (g > 0) this.idx.push(b, b + e + 1, b + e); else this.idx.push(b, b + e, b + e + 1);
    }
    return this;
  }

  /** The same on both sides: f gets 1 for right and -1 for left. */
  pair(f: (s: number, side: 'r' | 'l') => void) { f(1, 'r'); f(-1, 'l'); return this; }

  ball(skin: string, x: number, y: number, z: number, rx: number, ry: number, rz: number, sides: number, hex: number, coat = 0, paint?: LoftOpts['paint']) {
    const n = this.n(sides), rows = Math.max(3, Math.round(n / 2)), k = this.v, h = this.hang(skin, 0);
    for (let i = 0; i <= rows; i++) {
      const f = -Math.PI / 2 + (Math.PI * i) / rows, sy = Math.sin(f), r = Math.cos(f);
      for (let e = 0; e <= n; e++) {
        const a = (e / n) * Math.PI * 2, cx = Math.cos(a) * r, cz = Math.sin(a) * r, l = Math.hypot(cx / rx, sy / ry, cz / rz) || 1, p = [x + cx * rx, y + sy * ry, z + cz * rz], nn = [cx / rx / l, sy / ry / l, cz / rz / l];
        this.vert(p, nn, paint ? paint(p[0], p[1], p[2], nn[0], nn[1], nn[2]) : hex, coat, h, [0, 0]);
        if (i && e) { const o = k + i * (n + 1) + e, b = o - n - 1; this.idx.push(b - 1, o - 1, o, b - 1, o, b); }
      }
    }
    return this;
  }

  /** Thin sheet between two lines, seen from both sides: a mane, a crest, a fin, a tail fan. */
  sheet(skin: Skin, low: V3[], high: V3[], hex: number, coat = 0, o: LoftOpts = {}) {
    for (const g of [1, -1]) {
      const k = this.v;
      low.forEach((a, i) => {
        const b = high[i], q = low[Math.min(low.length - 1, i + 1)], w = low[Math.max(0, i - 1)], u = [q[0] - w[0], q[1] - w[1], q[2] - w[2]], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        let nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = (Math.hypot(nn[0], nn[1], nn[2]) || 1) * g, h = this.hang(skin, i);
        nn = nn.map((e) => e / l);
        for (const p of [a, b]) this.vert(p, nn, o.paint ? o.paint(p[0], p[1], p[2], nn[0], nn[1], nn[2]) : hex, coat, h, o.mark ? o.mark(p[0], p[1], p[2], i) : [0, 0]);
        if (i) { const t = k + i * 2; if (g > 0) this.idx.push(t - 2, t, t + 1, t - 2, t + 1, t - 1); else this.idx.push(t - 2, t + 1, t, t - 2, t - 1, t + 1); }
      });
    }
    return this;
  }

  eyes(joint: string, x: number, y: number, z: number, r: number, hex = 0x17110d) { return this.pair((s) => this.ball(joint, x, y, z * s, r, r, r * 0.8, 6, hex, COAT.EYE)); }
}

const PER = 64; // joints per row of the texture

/** A stiff copy of an animal in the pose it has now, with a single joint. */
export function freeze(b: Beast, size: number, code = CARVED) {
  const m = b.model, T = new Float32Array(PER * 12 * Math.ceil((b.first + m.joints.length) / PER)), o = new Model(m.fine), I = m.idx;
  b.write(T);
  for (let i = 0; i < m.v; i++) {
    const p = at(b.first + m.rig[i * 3]), q = at(b.first + m.rig[i * 3 + 1]), w = m.rig[i * 3 + 2], x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], u = m.nrm[i * 3], v = m.nrm[i * 3 + 1], t = m.nrm[i * 3 + 2], P: number[] = [], N: number[] = [];
    for (let r = 0; r < 3; r++) { const k = [0, 1, 2, 3].map((c) => mix(T[p + r * 4 + c], T[q + r * 4 + c], w)); P.push((k[0] * x + k[1] * y + k[2] * z + k[3]) * size); N.push(k[0] * u + k[1] * v + k[2] * t); }
    const l = Math.hypot(...N) || 1;
    o.pos.push(...P); o.nrm.push(...N.map((n) => n / l)); o.rig.push(0, 0, 0);
    o.col.push(m.col[i * 4], m.col[i * 4 + 1], m.col[i * 4 + 2], m.col[i * 4 + 3] === COAT.EYE ? COAT.EYE : m.col[i * 4 + 3] + code); o.mark.push(m.mark[i * 2], m.mark[i * 2 + 1]);
  }
  for (const i of I) o.idx.push(i);
  return o;
}

/** One animal in the world: a place, and the turn of every joint. */
export class Beast {
  x = 0; y = 0; z = 0;
  /** Turn as in Shape.at: 0 points east, a quarter turn north. */
  a = 0;
  pitch = 0; roll = 0; size = 1;
  /** Three turns per joint: pitch (front up), yaw (to the left), roll. */
  readonly turn: Float32Array;
  /** Shift of the whole body before it is turned: forward, up, right. */
  readonly shift: V3 = [0, 0, 0];
  constructor(readonly model: Model, readonly first: number) { this.turn = new Float32Array(model.joints.length * 3); }

  /** Turn a joint. Missing joints are ignored, so one motion fits many animals. */
  set(name: string, pitch: number, yaw = 0, roll = 0) { const i = this.model.id[name]; if (i === undefined) return; const t = this.turn; t[i * 3] = pitch; t[i * 3 + 1] = yaw; t[i * 3 + 2] = roll; }

  /** Write the matrix of every joint into the texture. */
  write(T: Float32Array) {
    const J = this.model.joints, t = this.turn;
    for (let i = 0; i < J.length; i++) {
      const j = J[i], root = i === 0, p = root ? this.pitch : t[i * 3], w = root ? this.a : t[i * 3 + 1], r = root ? this.roll : t[i * 3 + 2];
      const cp = Math.cos(p), sp = Math.sin(p), cw = Math.cos(w), sw = Math.sin(w), cr = Math.cos(r), sr = Math.sin(r);
      // Yaw about y, then pitch about z, then roll about x.
      let a0 = cw * cp, a1 = -cw * sp * cr + sw * sr, a2 = cw * sp * sr + sw * cr, b0 = sp, b1 = cp * cr, b2 = -cp * sr, c0 = -sw * cp, c1 = sw * sp * cr + cw * sr, c2 = -sw * sp * sr + cw * cr;
      const o = at(this.first + i);
      let tx: number, ty: number, tz: number;
      if (root) {
        const s = this.size, [f, u, g] = this.shift;
        a0 *= s; a1 *= s; a2 *= s; b0 *= s; b1 *= s; b2 *= s; c0 *= s; c1 *= s; c2 *= s;
        tx = this.x + a0 * f + a1 * u + a2 * g; ty = this.y + b0 * f + b1 * u + b2 * g; tz = this.z + c0 * f + c1 * u + c2 * g;
      } else {
        const lx = j.x - (a0 * j.x + a1 * j.y + a2 * j.z), ly = j.y - (b0 * j.x + b1 * j.y + b2 * j.z), lz = j.z - (c0 * j.x + c1 * j.y + c2 * j.z), q = at(this.first + j.up);
        const A0 = T[q], A1 = T[q + 1], A2 = T[q + 2], B0 = T[q + 4], B1 = T[q + 5], B2 = T[q + 6], C0 = T[q + 8], C1 = T[q + 9], C2 = T[q + 10];
        tx = A0 * lx + A1 * ly + A2 * lz + T[q + 3]; ty = B0 * lx + B1 * ly + B2 * lz + T[q + 7]; tz = C0 * lx + C1 * ly + C2 * lz + T[q + 11];
        const [n0, n1, n2, m0, m1, m2, k0, k1, k2] = [A0 * a0 + A1 * b0 + A2 * c0, A0 * a1 + A1 * b1 + A2 * c1, A0 * a2 + A1 * b2 + A2 * c2, B0 * a0 + B1 * b0 + B2 * c0, B0 * a1 + B1 * b1 + B2 * c1, B0 * a2 + B1 * b2 + B2 * c2, C0 * a0 + C1 * b0 + C2 * c0, C0 * a1 + C1 * b1 + C2 * c1, C0 * a2 + C1 * b2 + C2 * c2];
        a0 = n0; a1 = n1; a2 = n2; b0 = m0; b1 = m1; b2 = m2; c0 = k0; c1 = k1; c2 = k2;
      }
      T[o] = a0; T[o + 1] = a1; T[o + 2] = a2; T[o + 3] = tx; T[o + 4] = b0; T[o + 5] = b1; T[o + 6] = b2; T[o + 7] = ty; T[o + 8] = c0; T[o + 9] = c1; T[o + 10] = c2; T[o + 11] = tz;
    }
  }
}
/** Offset of a joint's matrix: three texels side by side. */
const at = (i: number) => (Math.floor(i / PER) * PER * 3 + (i % PER) * 3) * 4;

const SKIN = /* glsl */ `
attribute vec4 rig; // joint, second joint, share of the second in thousandths, animal
uniform highp sampler2D uJoints;
vec3 pv, nv;
void beast() {
  int a = int(rig.x + 0.5), b = int(rig.y + 0.5);
  ivec2 p = ivec2((a % ${PER}) * 3, a / ${PER}), q = ivec2((b % ${PER}) * 3, b / ${PER});
  vec4 r0 = texelFetch(uJoints, p, 0), r1 = texelFetch(uJoints, p + ivec2(1, 0), 0), r2 = texelFetch(uJoints, p + ivec2(2, 0), 0);
  if (rig.z > 0.5) { float w = rig.z * 0.001; r0 = mix(r0, texelFetch(uJoints, q, 0), w); r1 = mix(r1, texelFetch(uJoints, q + ivec2(1, 0), 0), w); r2 = mix(r2, texelFetch(uJoints, q + ivec2(2, 0), 0), w); }
  vec4 h = vec4(pv, 1.0);
  pv = vec3(dot(r0, h), dot(r1, h), dot(r2, h));
  nv = normalize(vec3(dot(r0.xyz, nv), dot(r1.xyz, nv), dot(r2.xyz, nv)));
}
`;

const COATS = /* glsl */ `
varying vec4 vCol; varying vec3 vOP; varying vec2 vMk; flat varying float vWho;
/** Distances to the two nearest cell centres, and a number for the nearest. */
vec3 cells(vec3 p) {
  vec3 i = floor(p), f = fract(p); vec3 d = vec3(9.0, 9.0, 0.0);
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) {
    vec3 g = vec3(a, b, c), q = i + g, r = g + 0.12 + 0.76 * vec3(h31(q), h31(q + 17.3), h31(q + 41.7)) - f;
    float e = dot(r, r);
    if (e < d.x) d = vec3(e, d.x, h31(q + 7.7)); else if (e < d.y) d.y = e;
  }
  return vec3(sqrt(d.xy), d.z);
}
void coat(inout vec3 c, inout vec3 glow, int k, vec3 n, vec3 V) {
  vec3 p = vOP, q = p + vWho * vec3(3.17, 1.31, 2.23);
  float px = max(length(fwidth(vOP)) * 0.6, 1e-4), near = 1.0 - smoothstep(0.004, 0.03, px), mid = 1.0 - smoothstep(0.03, 0.15, px);
  float hair = vnoise3(q * vec3(30.0, 13.0, 34.0));
  if (k == 1) c *= 0.90 + 0.13 * vnoise3(q * 5.0) + near * 0.16 * (hair - 0.45);
  else if (k == 2) {
    c *= 0.94 + near * 0.12 * (hair - 0.4);
    float s = vMk.x + 0.42 * (vnoise3(q * 4.6) - 0.5), w = vMk.y * (0.86 + 0.35 * vnoise3(q * 7.0 + 5.0)), e = abs(fract(s) - 0.5) * 2.0, fw = max(fwidth(vMk.x) * 2.2, 0.02);
    float b = vMk.y > 0.02 ? 1.0 - smoothstep(w - fw, w + fw, e) : 0.0;
    c = mix(c, vec3(0.022, 0.019, 0.018), mix(b, w * 0.9, smoothstep(0.35, 1.1, fw)));
  } else if (k == 3) {
    vec3 d = cells(q * vec3(4.3, 3.6, 4.3) + 0.25 * vnoise3(q * 6.0));
    float w = 0.11 + (1.0 - vMk.y) * 0.75, b = smoothstep(w - px * 3.0, w + 0.05 + px * 3.0, d.y - d.x);
    c = mix(c, vec3(0.32, 0.135, 0.045) * (0.72 + 0.62 * d.z) * (0.8 + 0.35 * smoothstep(0.75, 0.1, d.x)), b * smoothstep(0.03, 0.2, vMk.y));
    c *= 0.95 + near * 0.12 * (hair - 0.4);
  } else if (k == 4) {
    float a = vnoise3(q * 5.4) * 0.72 + vnoise3(q * 13.0) * 0.28, b = vnoise3(q * 6.7 + 19.0) * 0.75 + vnoise3(q * 15.0) * 0.25, e = 0.02 + px;
    c = mix(vec3(0.030, 0.026, 0.024), vec3(0.42, 0.21, 0.065), smoothstep(0.46 - e, 0.46 + e, a));
    c = mix(c, vec3(0.80, 0.74, 0.62), smoothstep(0.60 - e, 0.60 + e, b));
    c *= 0.92 + near * 0.2 * (hair - 0.4);
  } else if (k == 5) {
    float a = vnoise3(q * 1.75 + 3.0) * 0.8 + vnoise3(q * 5.0) * 0.2, e = 0.008 + px;
    c = mix(c, vec3(0.024, 0.021, 0.021), smoothstep(0.485 - e, 0.485 + e, a));
    c *= 0.95 + near * 0.12 * (hair - 0.4);
  } else if (k == 6) { // feathers lie in short rows
    float r = fract(q.x * 13.0 + 0.35 * sin(q.y * 46.0) + 0.3 * sin(q.z * 40.0));
    c *= 0.95 + 0.06 * vnoise3(q * 8.0) - near * 0.13 * smoothstep(0.65, 1.0, r);
  } else if (k == 7) {
    float a = vnoise3(q * vec3(21.0, 5.0, 21.0)), b = vnoise3(q * vec3(46.0, 9.0, 46.0));
    c *= 0.70 + 0.32 * vnoise3(q * 3.1) + mid * 0.34 * (a - 0.35) + near * 0.24 * (b - 0.4);
  } else if (k == 8) {
    float a = abs(vnoise3(q * vec3(7.0, 15.0, 9.0)) - 0.5), b = abs(vnoise3(q * vec3(23.0, 31.0, 23.0)) - 0.5);
    c *= 0.88 + 0.16 * vnoise3(q * 2.0) - mid * 0.17 * (1.0 - smoothstep(0.0, 0.10, a)) - near * 0.14 * (1.0 - smoothstep(0.0, 0.12, b));
    c *= 1.0 - 0.42 * mid * vMk.y * (1.0 - smoothstep(0.0, 0.09, abs(fract(vMk.x) - 0.5)));
  } else if (k == 9 || k == 11) {
    float f = pow(1.0 - abs(dot(n, V)), 3.0);
    if (k == 11) { vec3 d = cells(q * 17.0); c *= 1.0 + mid * 0.75 * (1.0 - smoothstep(0.16, 0.34, d.x)) * step(0.45, d.z); }
    c *= 0.92 + 0.12 * vnoise3(q * 5.0);
    glow += skyAt(reflect(-V, n)) * (0.03 + 0.42 * f);
  } else if (k == 10) { vec3 r = reflect(-V, n); glow += vec3(0.85) * smoothstep(0.93, 0.98, dot(r, normalize(uSunDir + vec3(0.0, 0.5, 0.0) + V * 0.8))) + skyAt(r) * 0.06; }
    else if (k == 13) { vec3 r = reflect(-V, n); c *= 0.45 + 0.35 * step(0.5, fract(p.y * 5.0 + atan(p.z, p.x) * 0.3183)); glow += (dot(skyAt(r), vec3(0.333)) * vec3(1.0, 0.72, 0.30) + LAMP * uNight * 0.4) * 0.34; }
  else if (k == 14) { // measured around the upright body, in metres
    float a = abs(atan(p.z, p.x + 0.01)), y = p.y, e = 0.03 + px * 6.0, top = 0.415, band = smoothstep(0.355 - 0.006, 0.355 + 0.006, y + 0.05 * (1.0 - cos(a))) * (1.0 - smoothstep(0.388 - 0.006, 0.388 + 0.006, y + 0.05 * (1.0 - cos(a))));
    float side = smoothstep(0.98 - e, 0.98 + e, a) * (1.0 - smoothstep(1.16 - e, 1.16 + e, a)) * (1.0 - step(0.372, y));
    float white = (1.0 - smoothstep(1.42 - e, 1.42 + e, a)) * (1.0 - smoothstep(top + 0.05 * a, top + 0.02 + 0.05 * a, y)) * (1.0 - max(band * (1.0 - smoothstep(1.1, 1.2, a)), side));
    float face = 1.0 - smoothstep(0.55, 0.62, a);
    white = max(white, (1.0 - face) * smoothstep(0.49, 0.50, y) * (1.0 - smoothstep(2.0, 2.15, a)));
    c = mix(c, vec3(0.80, 0.80, 0.78), white * smoothstep(0.045, 0.06, y));
    c *= 0.95 + near * 0.1 * (hair - 0.4);
  } else if (k == 15) {
    float r = length((p.xy - vec2(0.045, 0.612)) * vec2(1.0, 0.95)), z = abs(p.z);
    float arc = smoothstep(0.046, 0.051, r) * (1.0 - smoothstep(0.069, 0.074, r)) * smoothstep(0.012, 0.018, z) * (1.0 - smoothstep(0.068, 0.076, p.x));
    c = mix(c, vec3(0.82, 0.82, 0.80), arc);
    c = mix(c, vec3(0.80, 0.33, 0.33), smoothstep(0.016, 0.012, length(p.xy - vec2(0.062, 0.644))) * step(0.015, z));
  }
  if (k < 12 || k > 13) c *= 0.74 + 0.26 * smoothstep(-0.75, 0.35, n.y); // the belly sits in its own shade
}
`;

/** Material for one herd. All herds share the program. */
function material(joints: THREE.DataTexture) {
  const u = { uJoints: { value: joints } };
  const mat = lambert({
    name: 'zoo-beast', uniforms: u,
    vHead: `attribute vec4 pcol; attribute vec2 mark;\nvarying vec4 vCol; varying vec3 vOP; varying vec2 vMk; flat varying float vWho;\n${SKIN}`,
    vNormal: 'pv = position; nv = normal; beast();\nvec3 objectNormal = nv;',
    vBegin: 'transformed = pv; vCol = pcol; vOP = position; vMk = mark; vWho = rig.w;',
    fHead: COATS,
    color: `int k = int(vCol.a * 255.0 + 0.5);
      bool wood = k >= ${CARVED};
      if (wood) k -= ${CARVED};
      vec3 c = pow(vCol.rgb, vec3(2.2));
      coat(c, glow, k, n, V);
      if (wood && k != 13) { float f = pow(1.0 - abs(dot(n, V)), 4.0); glow += dot(skyAt(reflect(-V, n)), vec3(0.333)) * vec3(1.0, 0.97, 0.92) * (0.015 + 0.16 * f); }
      diffuseColor.rgb = weathered(c, n, w, 0.12);`,
  });
  mat.userData.own = true;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.customProgramCacheKey = () => 'zoo-beast-depth';
  depth.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SKIN}`).replace('#include <begin_vertex>', 'pv = position; nv = vec3(0.0, 1.0, 0.0); beast();\nvec3 transformed = pv;');
  };
  return { mat, depth };
}

/** All skins in one geometry, and where the triangles of each one are. `first` is the place of its joints in the texture. */
function skins(models: Model[], first: number[], centre: V3, reach: number) {
  let v = 0, i = 0;
  for (const m of models) { v += m.v; i += m.idx.length; }
  const pos = new Float32Array(v * 3), nrm = new Int8Array(v * 4), col = new Uint8Array(v * 4), rig = new Uint16Array(v * 4), mark = new Float32Array(v * 2), idx = v > 65535 ? new Uint32Array(i) : new Uint16Array(i), at: [number, number][] = [];
  let ov = 0, oi = 0;
  models.forEach((m, k0) => {
    const who = k0 % first.length, f = first[who];
    pos.set(m.pos, ov * 3); col.set(m.col, ov * 4); mark.set(m.mark, ov * 2);
    for (let k = 0; k < m.v; k++) {
      for (let e = 0; e < 3; e++) nrm[(ov + k) * 4 + e] = m.nrm[k * 3 + e] * 127;
      rig[(ov + k) * 4] = f + m.rig[k * 3]; rig[(ov + k) * 4 + 1] = f + m.rig[k * 3 + 1]; rig[(ov + k) * 4 + 2] = Math.round(m.rig[k * 3 + 2] * 1000); rig[(ov + k) * 4 + 3] = who;
    }
    for (let k = 0; k < m.idx.length; k++) idx[oi + k] = ov + m.idx[k];
    at.push([oi, m.idx.length]);
    ov += m.v; oi += m.idx.length;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true));
  g.setAttribute('pcol', new THREE.BufferAttribute(col, 4, true));
  g.setAttribute('rig', new THREE.BufferAttribute(rig, 4));
  g.setAttribute('mark', new THREE.BufferAttribute(mark, 2));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...centre), reach);
  return { g, idx, at };
}

/** How an animal is drawn: not at all, with few sides, with all of them. Add DARK for a shadow. */
export const GONE = 0, PLAIN = 1, FINE = 2, DARK = 4;

/** Animals drawn together in one call. Their joints live in a small texture. */
export class Herd {
  readonly beasts: Beast[] = [];
  readonly mesh: THREE.Mesh;
  private data: Float32Array;
  private tex: THREE.DataTexture;
  private depth: THREE.Material;
  /** Triangles of every skin, the coarse ones after the fine ones, and the detail each animal is drawn with. */
  private idx: Uint16Array | Uint32Array; private at: [number, number][]; private now: Uint8Array;
  private range = { drawn: 0, from: 0, dark: 0 };

  /** `far` are the same models with fewer sides. */
  constructor(models: Model[], centre: V3, reach: number, far: Model[] = models) {
    const first: number[] = [];
    let j = 0;
    for (const m of models) { this.beasts.push(new Beast(m, j)); first.push(j); j += m.joints.length; }
    const { g, idx, at } = skins(far === models ? models : [...models, ...far], first, centre, reach), most = models.reduce((s, m) => s + m.idx.length, 0), least = far.reduce((s, m) => s + m.idx.length, 0);
    this.idx = idx; this.at = at; this.now = new Uint8Array(models.length).fill(255);
    g.setIndex(new THREE.BufferAttribute(idx instanceof Uint16Array ? new Uint16Array(most + least) : new Uint32Array(most + least), 1));
    const rows = Math.max(1, Math.ceil(j / PER));
    this.data = new Float32Array(PER * 3 * rows * 4);
    this.tex = new THREE.DataTexture(this.data, PER * 3, rows, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    this.tex.generateMipmaps = false;
    const { mat, depth } = material(this.tex);
    this.depth = depth;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.customDepthMaterial = depth;
    this.mesh.receiveShadow = true;
    split(this.mesh, () => this.range);
    this.detail(() => FINE | DARK);
  }

  /** Decide for every animal how it is drawn. `f` gets its number and what it was until now. */
  detail(f: (i: number, was: number) => number) {
    const { now, at, idx, range, mesh } = this, n = now.length, a = mesh.geometry.index!, J = a.array as Uint16Array;
    let same = true;
    for (let i = 0; i < n; i++) { const d = f(i, now[i]); if (d !== now[i]) { now[i] = d; same = false; } }
    if (same) return;
    let o = 0;
    const put = (k: number) => { const [from, count] = at[k % at.length]; J.set((idx as Uint16Array).subarray(from, from + count), o); o += count; }, plain = at.length > n ? n : 0;
    for (let i = 0; i < n; i++) if (now[i] & 3) put(now[i] & FINE ? i : i + plain);
    range.drawn = range.from = o;
    for (let i = 0; i < n; i++) if (now[i] & 3 && now[i] & DARK) put(i + plain);
    range.dark = o - range.from;
    mesh.visible = range.drawn > 0;
    mesh.castShadow = range.dark > 0;
    mesh.geometry.setDrawRange(0, range.drawn);
    a.needsUpdate = true;
  }

  /** Send every joint to the graphics card. Once per frame, after the animals have moved. */
  sync() { for (const b of this.beasts) b.write(this.data); this.tex.needsUpdate = true; }

  dispose() { this.tex.dispose(); this.depth.dispose(); }
}
