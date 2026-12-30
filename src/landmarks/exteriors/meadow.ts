import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { f32, packIndex, u32, u8 } from '../../world/build/mesh';
import { dice } from '../shows/kit';

/** Wild plants for shores and prairies: reeds, cattails, tall grass, flowers. Every blade is a bent strip of three triangles, a whole patch is
 *  one mesh. Blades sway in the wind, are green in summer, gold in the fall, and stand as straw until spring. */
/** What a corner belongs to: leaves that turn, flowers that wither, things that stay as they are, and summer planting that is gone in winter. */
const LEAF = 0, BLOOM = 1, KEEP = 2, ANNUAL = 3;

const PLANTS = (() => {
  const m = lambert({
    name: 'meadow',
    vHead: 'attribute vec4 pcol;\nattribute float up;\nuniform float uLeaf;\nvarying vec4 vCol;\nvarying float vUp;', vNormal: 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);',
    vBegin: `vCol = pcol; vUp = up * 2.55; if (pcol.a > 0.002 && pcol.a < 0.006 && up < 0.002) transformed.y -= (1.0 - uLeaf) * 0.3; // lily pads sink in the fall
      if (pcol.a > 0.010) transformed.y -= vUp * (1.0 - smoothstep(0.05, 0.4, uLeaf)) + 0.1 * step(uLeaf, 0.05);
      { float a = uTime * (1.1 + 0.5 * fract(position.x * 0.37)) + position.x * 0.35 + position.z * 0.22; transformed.xz += (uWind * 0.011 + vec2(sin(a), cos(a * 0.8)) * 0.028 * (0.4 + length(uWind) * 0.12)) * vUp * vUp * 0.4; }`,
    fHead: 'varying vec4 vCol;\nvarying float vUp;\nuniform float uLeaf;\nuniform vec3 uLeafTint;',
    color: `vec3 c = pow(vCol.rgb, vec3(2.2)); float k = vCol.a * 255.0, fall = clamp((uLeafTint.r - 1.0) / 2.1, 0.0, 1.0), green = uLeaf * (1.0 - 0.85 * fall), lum = dot(c, vec3(0.35, 0.5, 0.15));
      if (k < 0.5) c = mix(mix(vec3(0.50, 0.385, 0.215), vec3(0.58, 0.36, 0.12), fall) * (0.6 + 2.0 * lum), c, green); else if (k < 1.5 || k > 2.5) c = mix(vec3(0.20, 0.13, 0.075), c, green);
      c *= 0.7 + 0.45 * smoothstep(0.0, 0.9, vUp);
      if (k > 1.5 && k < 2.5) c = mix(c, vec3(0.80, 0.85, 0.92), 0.85 * smoothstep(0.1, 0.7, uSnow) * smoothstep(0.35, 0.95, vUp + 0.3 * (vnoise(w * 5.0) - 0.5))); // snow on what stays green
      diffuseColor.rgb = weathered(c, n, w, 0.22);`,
  }, { side: THREE.DoubleSide }), patch = m.onBeforeCompile;
  // Both sides of a blade are lit alike, from above.
  m.onBeforeCompile = (s, r) => { patch.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')).replace('if (!gl_FrontFacing) n = -n;', ''); };
  return m;
})();

type RGB = [number, number, number];
const rgb = (h: number, k = 1): RGB => [Math.min(255, ((h >> 16) & 255) * k), Math.min(255, ((h >> 8) & 255) * k), Math.min(255, (h & 255) * k)];
const REED = [0x5f8a3c, 0x6d9443, 0x547d38, 0x7ba04c], REEDTIP = [0x8fae55, 0xa2b562, 0x86a64f], GRASS = [0x8bb04e, 0x9bb954, 0x7fa648, 0xaabb5c], GRASSTIP = [0xd9c67c, 0xcdbd6c, 0xe2cd8a, 0xbfc068], SEDGE = [0x5c8f3e, 0x6b9c45], GOLD = [0xf0c02e, 0xe8b01f, 0xf6d04c], VIOLET = [0x8d5aa8, 0xa468b8, 0xb884c4], ROSE = [0xd986ab, 0xc96f98, 0xe4a2be], WHITE = [0xf4f1e4, 0xe9e6d2];

/** From how far on (to its middle) a fine patch has simpler blades. */
const LEAN = 27;
/** From how far on a plain patch is seen with straight blades, and with half of them. A tall one is 19 and 11 pixels high there and at most one wide. */
const STRAIGHT = 45, SPARSE = 75;
/** One patch of plants around an origin. */
export class Meadow {
  private pos = f32(30000); private col = u8(40000); private up = u8(10000); private idx = u32(30000); private n = 0;
  /** Blades by themselves: three triangles each. A fine patch has them with two as well, for when one is not close to it, and a plain one with one, because from afar nobody sees them bend. */
  private bent = u32(30000); private straight = [u32(6000), u32(6000)];
  private skip = 0; private r: () => number;
  /** `coarse` leaves out two blades of three and makes the others wider, for patches that are further away. */
  constructor(readonly x: number, readonly y: number, readonly z: number, seed: number, readonly coarse = false) { this.r = dice((Math.abs(Math.round(seed)) % 100000) * 13 + 7); }
  get size() { return (this.idx.n + this.bent.n) / 3; }

  private v(x: number, y: number, z: number, h: number, c: RGB, code: number) { this.pos.push(x - this.x, y - this.y, z - this.z); this.col.push(c[0], c[1], c[2], code); this.up.push(Math.min(255, h * 100)); return this.n++; }
  /** A blade from the ground, `h` tall, leaning over by `lean` toward `az`. */
  private blade(x: number, y: number, z: number, az: number, h: number, w: number, lean: number, c0: RGB, c1: RGB, code = LEAF) {
    if (this.coarse) { if (this.skip++ % 3) return; w *= 2.3; }
    const t = this.r() * 3.14, wx = Math.cos(t) * w, wz = Math.sin(t) * w, dx = Math.cos(az) * lean, dz = Math.sin(az) * lean, m = 0.58, mid: RGB = [(c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, (c0[2] + c1[2]) / 2];
    const a = this.v(x - wx, y, z - wz, 0, c0, code), b = this.v(x + wx, y, z + wz, 0, c0, code), c = this.v(x + dx * 0.3 + wx * 0.8, y + h * m, z + dz * 0.3 + wz * 0.8, h * m, mid, code), d = this.v(x + dx * 0.3 - wx * 0.8, y + h * m, z + dz * 0.3 - wz * 0.8, h * m, mid, code), e = this.v(x + dx, y + h, z + dz, h, c1, code);
    this.bent.push3(a, b, c); this.bent.push3(a, c, d); this.bent.push3(d, c, e); if (this.coarse) this.straight[this.skip % 6 === 1 ? 0 : 1].push3(a, b, e); else { this.straight[0].push3(a, b, c); this.straight[0].push3(a, c, e); }
  }
  /** A small spindle: the head of a flower or of a cattail. */
  private head(x: number, y: number, z: number, r: number, h: number, up: number, c: RGB, code: number) {
    const lo = this.v(x, y - h / 2, z, up, [c[0] * 0.7, c[1] * 0.7, c[2] * 0.7], code), hi = this.v(x, y + h / 2, z, up, c, code), q = [0, 1, 2].map((i) => this.v(x + Math.cos(i * 2.094) * r, y, z + Math.sin(i * 2.094) * r, up, c, code));
    for (let i = 0; i < 3; i++) { const a = q[i], b = q[(i + 1) % 3]; this.idx.push(a, b, lo, b, a, hi); }
  }
  private stem(x: number, y: number, z: number, h: number, dx: number, dz: number, c: RGB, w = 0.012) { if (this.coarse) return; const a = this.v(x - w, y, z, 0, c, LEAF), b = this.v(x + w, y, z, 0, c, LEAF), d = this.v(x + dx, y + h, z + dz, h, c, LEAF); this.idx.push(a, b, d); }

  /** A stand of reeds, about a metre wide and up to two high. Some carry the brown heads of cattails. */
  reeds(x: number, y: number, z: number, s = 1) {
    const r = this.r, c0 = REED[Math.floor(r() * 4)], tail = r() < 0.4, core = rgb(c0, 0.55), N = 11;
    // A dark heart, so that the stand looks full from afar.
    { const h = 0.95 * s, top = this.v(x, y + h, z, h, rgb(c0, 0.8), LEAF), q = [0, 1, 2, 3, 4].map((i) => this.v(x + Math.cos(i * 1.257) * 0.42 * s, y - 0.1, z + Math.sin(i * 1.257) * 0.42 * s, 0, core, LEAF)); for (let i = 0; i < 5; i++) this.idx.push(q[i], q[(i + 1) % 5], top); }
    for (let i = 0; i < N; i++) { const a = i * 2.4 + r(), d = Math.sqrt((i + 0.4) / N) * 0.52 * s, h = (1.35 + r() * 0.75) * s; this.blade(x + Math.cos(a) * d, y - 0.05, z + Math.sin(a) * d, a + (r() - 0.5), h, 0.03 + r() * 0.014, (0.1 + d * 0.5) * (0.5 + r()), rgb(c0, 0.75 + r() * 0.3), rgb(REEDTIP[Math.floor(r() * 3)], 0.9 + r() * 0.2)); }
    if (tail) for (let i = 0; i < (this.coarse ? 1 : 3); i++) { const a = i * 2.1 + r() * 2, d = 0.12 + r() * 0.3, h = (1.6 + r() * 0.35) * s, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; this.stem(X, y, Z, h, 0.05, 0.03, rgb(c0)); this.head(X + 0.04, y + h - 0.1, Z + 0.025, 0.035, 0.3, h - 0.1, rgb(0x6b4527), KEEP); }
  }
  /** Prairie grass, waist-high, with tips the colour of sand. */
  grass(x: number, y: number, z: number, s = 1) {
    const r = this.r, c = GRASS[Math.floor(r() * 4)], t = GRASSTIP[Math.floor(r() * 4)], N = 13;
    for (let i = 0; i < N; i++) { const a = i * 2.4 + r(), d = Math.sqrt((i + 0.3) / N) * 0.46 * s, h = (0.5 + r() * 0.6) * s; this.blade(x + Math.cos(a) * d, y - 0.04, z + Math.sin(a) * d, a + r() - 0.5, h, 0.024 + r() * 0.013, h * (0.2 + r() * 0.35), rgb(c, 0.95 + r() * 0.2), rgb(t, 0.88 + r() * 0.2)); }
  }
  /** Low, broad tufts at the edge of the water. */
  sedge(x: number, y: number, z: number, s = 1) { const r = this.r, c = SEDGE[Math.floor(r() * 2)]; for (let i = 0; i < 9; i++) { const a = i * 0.698 + r() * 0.4, h = (0.32 + r() * 0.28) * s; this.blade(x + Math.cos(a) * 0.07, y - 0.03, z + Math.sin(a) * 0.07, a, h, 0.03, (0.25 + r() * 0.22) * s, rgb(c, 0.7), rgb(c, 1.15 + r() * 0.2)); } }
  /** Flowers of the prairie: goldenrod, coneflowers, asters, or white ones. */
  bloom(x: number, y: number, z: number, kind: number, s = 1) {
    const r = this.r, C = [GOLD, VIOLET, ROSE, WHITE][kind % 4], g = rgb(0x5f8a3f, 0.9);
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(); this.blade(x + Math.cos(a) * 0.12, y - 0.03, z + Math.sin(a) * 0.12, a, (0.4 + r() * 0.25) * s, 0.04, 0.2, rgb(0x55803a, 0.75), rgb(0x7ba04c)); }
    for (let i = 0; i < (this.coarse ? 3 : 6); i++) {
      const a = i * 2.4 + r(), d = 0.08 + r() * 0.28, h = (0.62 + r() * 0.4) * s, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, c = rgb(C[Math.floor(r() * C.length)]); this.stem(X * 0.6 + x * 0.4, y, Z * 0.6 + z * 0.4, h, (X - x) * 0.4, (Z - z) * 0.4, g);
      if (kind % 4 === 0) for (let j = 0; j < (this.coarse ? 1 : 2); j++) this.head(X + j * 0.04, y + h - j * 0.08, Z + j * 0.03, 0.042 - j * 0.008, 0.12, h, c, BLOOM); else if (kind % 4 === 1) this.head(X, y + h, Z, 0.04, 0.3, h, c, BLOOM); else { this.head(X, y + h, Z, 0.085, 0.06, h, c, BLOOM); }
    }
  }
  /** A cushion of leaves, `s` wide: summer planting in one colour (coleus, begonias, hostas), or an evergreen shrub that stays. */
  mound(x: number, y: number, z: number, s: number, h: number, colors: number[], o: { green?: boolean; flowers?: number[] } = {}) {
    const r = this.r, code = o.green ? KEEP : ANNUAL, c0 = colors[Math.floor(r() * colors.length)], n = this.coarse ? 5 : o.green ? 8 : 6, turn = r() * 6, ring = (k: number, up: number, f: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + turn + up, q = s * k * (0.86 + 0.28 * r()); return this.v(x + Math.cos(a) * q, y + h * up - (up ? 0 : 0.05), z + Math.sin(a) * q, h * up, rgb(c0, f * (0.94 + 0.12 * r())), code); });
    // An evergreen is a full round dome, summer planting a flat cushion. From afar one ring has to do.
    const R = this.coarse ? [ring(o.green ? 0.95 : 0.85, 0.12, 0.78)] : o.green ? [ring(0.74, 0, 0.6), ring(0.98, 0.36, 0.82), ring(0.72, 0.8, 1.04)] : [ring(0.7, 0, 0.62), ring(0.8, 0.3, 0.8)], top = this.v(x, y + h * 0.95, z, h, rgb(c0, o.green ? 1.18 : 0.95), code), L = R[R.length - 1];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (let k = 1; k < R.length; k++) this.idx.push(R[k - 1][i], R[k - 1][j], R[k][j], R[k - 1][i], R[k][j], R[k][i]); this.idx.push(L[i], L[j], top); }
    // Leaves that stand out of it, broad and pointed.
    if (!o.green && !this.coarse) for (let i = 0; i < 7; i++) { const a = i * 2.4 + r() * 0.8, d = s * (0.2 + 0.5 * r()), c = colors[Math.floor(r() * colors.length)]; this.blade(x + Math.cos(a) * d, y + h * 0.3, z + Math.sin(a) * d, a, h * (0.5 + r() * 0.35), 0.05 + s * 0.09, s * (0.25 + r() * 0.35), rgb(c, 0.85), rgb(c, 1.12 + r() * 0.15), code); }
    if (o.flowers) for (let i = 0; i < (this.coarse ? 2 : 6); i++) { const a = i * 2.4 + r(), d = Math.sqrt((i + 0.5) / 6) * s * 0.85; this.head(x + Math.cos(a) * d, y + h * (1.02 - 0.4 * (d / s) ** 2), z + Math.sin(a) * d, 0.055 + s * 0.05, 0.08 + s * 0.04, h, rgb(o.flowers[Math.floor(r() * o.flowers.length)]), code); }
  }
  /** A lily pad on the water, now and then with a flower. */
  pad(x: number, y: number, z: number, s: number, flower: boolean, tint?: number) {
    const r = this.r, a = r() * 6.28, c = tint === undefined ? rgb([0x5f8f3f, 0x74a24a, 0x4f7f3c][Math.floor(r() * 3)], 1.25) : rgb(tint), o = this.v(x, y, z, 0, c, BLOOM), N = 7, e = tint === undefined ? 6 / N : 6 / (N - 1), q = Array.from({ length: N }, (_, i) => this.v(x + Math.cos(a + i * e) * s, y, z + Math.sin(a + i * e) * s, 0, c, BLOOM));
    for (let i = 0; i + 1 < N; i++) this.idx.push(o, q[i + 1], q[i]); if (flower) this.head(x, y + 0.07, z, 0.11, 0.12, 1, rgb(r() < 0.5 ? 0xf8f4ec : 0xf0b8ca, 1), BLOOM);
  }

  mesh(): THREE.Mesh {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.done(), 3)); g.setAttribute('pcol', new THREE.BufferAttribute(this.col.done(), 4, true)); g.setAttribute('up', new THREE.BufferAttribute(this.up.done(), 1, true));
    // Bent blades, everything else, simpler blades in two halves: close by one draws the first two, from afar the last three, from the other side of the water one half less.
    const [half, rest] = this.straight, A = this.bent.n, B = this.idx.n, C = half.n + rest.n, all = new Uint32Array(A + B + C); all.set(this.bent.done()); all.set(this.idx.done(), A); all.set(half.done(), A + B); all.set(rest.done(), A + B + half.n);
    g.setIndex(new THREE.BufferAttribute(packIndex(all, this.n), 1)); g.setDrawRange(0, A + B);
    const m = new THREE.Mesh(g, PLANTS); m.receiveShadow = true; if (C) m.userData.range = (d: number) => (d < (this.coarse ? STRAIGHT : LEAN) ? [0, A + B] : [A, B + (d < SPARSE ? C : half.n)]); return m;
  }
}

/** Smooth random hills between 0 and 1, for drifts of one kind of plant. */
export function drift(x: number, z: number, size: number, seed = 0) {
  const u = x / size + seed * 17.3, v = z / size - seed * 9.1, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, h = (a: number, b: number) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); }, s = (t: number) => t * t * (3 - 2 * t);
  return (h(i, j) * (1 - s(f)) + h(i + 1, j) * s(f)) * (1 - s(g)) + (h(i, j + 1) * (1 - s(f)) + h(i + 1, j + 1) * s(f)) * s(g);
}
