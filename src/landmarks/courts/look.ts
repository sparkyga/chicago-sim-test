import * as THREE from 'three';
import { lambert, U } from '../../render/materials';
import type { Solids } from '../../world/collision';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { Floors } from '../../world/walk';
import { BOARD, RIM, RING, type Hoop } from './ball';
import { ASPHALT, CHAIN, HALF, LIT, TENNIS, type Court, type Group } from './data';
import { NET, POST } from './rally';
import { needed, type Block } from './shade';

const lin = (h: number) => { const c = new THREE.Color().setHex(h, THREE.SRGBColorSpace); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
/** Alpha codes of this material, on top of 0 plain, 1 lamp and 10 gloss. */
const EDGE = 199, PAVE = 200;

/** Marks that a ball and shoes leave in the snow or on clay: a small picture laid over one court. */
export class Marks {
  static readonly N = 256;
  private data = new Uint8Array(Marks.N * Marks.N);
  readonly map = new THREE.DataTexture(this.data, Marks.N, Marks.N, THREE.RedFormat);
  private court: Court | null = null;
  private half: [number, number] = [1, 1]; private mid: [number, number] = [0, 0];
  constructor() { this.map.minFilter = this.map.magFilter = THREE.LinearFilter; this.map.unpackAlignment = 1; this.map.needsUpdate = true; }

  /** Clay takes marks without snow. */
  private clay = false;
  /** Lay a clean picture over a court. */
  over(c: Court | null, clay = false) {
    if (c === this.court) return;
    this.court = c; this.clay = clay;
    PAINT.uMarkOn.value.z = c ? 1 : 0;
    if (!c) return;
    this.data.fill(0); this.map.needsUpdate = true;
    const [a, b, d, e] = c.ends;
    this.half = [(b - a) / 2, (e - d) / 2]; this.mid = [(a + b) / 2, (d + e) / 2];
    const [x, z] = c.world(...this.mid);
    PAINT.uMarkAt.value.set(x, z, Math.cos(c.a), Math.sin(c.a)); PAINT.uMarkOn.value.set(...this.half, 1, clay ? 1 : 0);
  }
  /** Press a round mark into the snow at a world position. */
  add(x: number, z: number, r: number, deep = 1) {
    const c = this.court, N = Marks.N;
    if (!c || (U.uSnow.value < 0.15 && !this.clay)) return;
    const [u, v] = c.local(x, z), i0 = ((u - this.mid[0]) / this.half[0] * 0.5 + 0.5) * N, j0 = ((v - this.mid[1]) / this.half[1] * 0.5 + 0.5) * N, ri = (r / this.half[0]) * N * 0.5, rj = (r / this.half[1]) * N * 0.5;
    for (let j = Math.floor(j0 - rj * 1.6); j <= j0 + rj * 1.6 + 1; j++) for (let i = Math.floor(i0 - ri * 1.6); i <= i0 + ri * 1.6 + 1; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const d = Math.hypot((i + 0.5 - i0) / Math.max(0.7, ri), (j + 0.5 - j0) / Math.max(0.7, rj)), k = Math.max(0, Math.min(1, (1.5 - d) * 1.6)) * deep * 255, o = j * N + i;
      if (k > this.data[o]) this.data[o] = k;
    }
    this.map.needsUpdate = true;
  }
}

/** Uniforms of the court material. */
const PAINT = {
  uMarks: { value: null as THREE.DataTexture | null }, uMarkAt: { value: new THREE.Vector4() }, uMarkOn: { value: new THREE.Vector4() },
};
/** Baskets that shake: x, z of the one that was hit, seconds since, how hard; and x, z of a place where the ground trembles, how much, how far. */
const JOLT = { uJolt: { value: new THREE.Vector4(1e6, 0, 9, 0) }, uQuake: { value: new THREE.Vector4(1e6, 0, 0, 1) } };
/** Somebody or something has hit this ring. */
export function shake(h: Hoop, hard: number) { JOLT.uJolt.value.set(h.x, h.z, 0, hard); }
/** A train goes by. */
export function quake(x: number, z: number, much: number, far: number) { JOLT.uQuake.value.set(x, z, much, far); }
export const still = (dt: number) => { JOLT.uJolt.value.z += dt; };
/** How far a basket is off: up for its ring, and to the sides. `hub` is the ring's place in the world. */
const SHAKE = /* glsl */ `
uniform vec4 uJolt, uQuake;
vec3 shaken(vec2 hub) {
  vec3 o = vec3(0.0);
  vec2 d = hub - uJolt.xy;
  if (dot(d, d) < 0.05 && uJolt.z < 1.5) o.y -= uJolt.w * 0.075 * sin(uJolt.z * 31.0 + 0.6) * exp(-4.6 * uJolt.z);
  if (uQuake.z > 0.0) { float k = uQuake.z * (1.0 - smoothstep(uQuake.w * 0.6, uQuake.w, distance(hub, uQuake.xy))), t = uTime; o += k * vec3(0.006 * sin(t * 71.0 + hub.x), 0.011 * sin(t * 53.0 + hub.y), 0.006 * sin(t * 63.0)); }
  return o;
}`;
export const marks = new Marks();
PAINT.uMarks.value = marks.map;

const LINES = /* glsl */ `
float cover(float x, float a, float b, float p) { return clamp((min(x + p * 0.5, b) - max(x - p * 0.5, a)) / p, 0.0, 1.0); }
float under(float x, float b, float p) { return clamp((b - x) / p + 0.5, 0.0, 1.0); }
/** Lines and fields of a court. q along and across it from the middle, d half length and width, p size of a pixel, e how much wider than painted. Gives paint and which field. */
vec2 court(int k, vec2 q, vec2 d, vec2 p, float e) {
  vec2 a = abs(q);
  float t = 0.0, f = under(a.x, d.x, p.x) * under(a.y, d.y, p.y), L = d.x, W = d.y, pm = max(p.x, p.y), Le = L + e, We = W + e;
  #define LINE(x, a, b, p) cover(x, (a) - e, (b) + e, p)
  if (k == 2) { // tennis
    float s = L / 11.885, S = 4.115 * s, V = 6.4 * s;
    t = max(LINE(a.x, L - 0.09, L, p.x) * under(a.y, We, p.y), max(LINE(a.y, W - 0.05, W, p.y), LINE(a.y, S - 0.05, S, p.y)) * under(a.x, Le, p.x));
    t = max(t, max(LINE(a.x, V - 0.05, V, p.x) * under(a.y, S, p.y), LINE(q.y, -0.025, 0.025, p.y) * under(a.x, V, p.x)));
    t = max(t, LINE(q.y, -0.05, 0.05, p.y) * LINE(a.x, L - 0.2, L, p.x));
  } else if (k == 3) { // pickleball
    t = max(LINE(a.x, L - 0.05, L, p.x) * under(a.y, We, p.y), LINE(a.y, W - 0.05, W, p.y) * under(a.x, Le, p.x));
    t = max(t, max(LINE(a.x, 2.08, 2.13, p.x) * under(a.y, W, p.y), LINE(q.y, -0.025, 0.025, p.y) * LINE(a.x, 2.1, L, p.x)));
    f += under(a.x, 2.1, p.x) * under(a.y, W, p.y);
  } else { // basketball; x runs toward the basket
    float x = k == 1 ? q.x : a.x, rim = L - 1.6, foul = L - 5.79, key = W > 7.0 ? 2.44 : 1.83, far = min(L > 13.0 ? 6.75 : 6.02, W - 0.5);
    t = max(LINE(k == 1 ? a.x : x, L - 0.05, L, p.x) * under(a.y, We, p.y), LINE(a.y, W - 0.05, W, p.y) * under(a.x, Le, p.x));
    if (k == 0) t = max(t, LINE(q.x, -0.025, 0.025, p.x) * under(a.y, W, p.y));
    float ring = length(k == 1 ? vec2(q.x + L, q.y) : q);
    if (L > 9.4 || k == 1) t = max(t, LINE(ring, 1.75, 1.8, pm) * under(a.x, L, p.x));
    f += LINE(x, foul, L, p.x) * under(a.y, key + e, p.y);
    t = max(t, max(LINE(a.y, key - 0.05, key, p.y) * LINE(x, foul, L, p.x), LINE(x, foul, foul + 0.05, p.x) * under(a.y, key + e, p.y)));
    t = max(t, LINE(length(vec2(x - foul, q.y)), 1.75, 1.8, pm) * (x > foul ? 0.0 : 1.0));
    if (far > key + 0.4) t = max(t, x < rim ? LINE(length(vec2(x - rim, q.y)), far - 0.05, far, pm) * step(k == 1 ? -L : 0.0, x) : LINE(a.y, far - 0.05, far, p.y) * under(x, L, p.x));
  }
  #undef LINE
  return vec2(t, f);
}
/** edge: where the snow ends beside a swept line. */
vec3 paving(int k, int look, vec4 c, vec2 w, inout float hold, inout float edge) {
  vec2 q = c.xy, p = max(fwidth(q), vec2(1e-4));
  bool rough = (look & 8) != 0;
  vec2 g = court(k, q, c.zw, p, 0.0);
  int s = look & 3;
  vec3 out_, in_, key, line = ${lin(0xf4f1ea)};
  if (k == 2 && (look & 4) != 0) { out_ = ${lin(0x71907c)}; in_ = ${lin(0x7d9c86)}; key = in_; line = ${lin(0xf0eee4)}; }
  else if (k == 2) {
    out_ = s == 1 ? ${lin(0x7d5a4a)} : s == 2 ? ${lin(0x6a93ab)} : ${lin(0x567f63)}; in_ = s == 1 ? ${lin(0x4f8468)} : ${lin(0x4d86a8)}; key = in_;
  } else if (k == 3) { out_ = s == 1 ? ${lin(0x6a93ab)} : ${lin(0x567f63)}; in_ = ${lin(0x4a88a6)}; key = ${lin(0x3a6f8f)}; }
  else if (rough) { out_ = in_ = ${lin(0x74757a)}; key = ${lin(0x6b6c72)}; line = ${lin(0xe6e2d6)}; }
  else { out_ = s == 1 ? ${lin(0x6d7f86)} : ${lin(0x3f6f8f)}; in_ = ${lin(0x4d86a8)}; key = s == 1 ? ${lin(0xb4503f)} : s == 2 ? ${lin(0x35607f)} : ${lin(0x3f6f8f)}; }
  int t = look >> 4; // colors seen in aerial photos, by group (COATS)
  if (t == 1) { in_ = ${lin(0xa4604d)}; out_ = ${lin(0x55736a)}; key = ${lin(0x5b7a70)}; line = ${lin(0xe9e4da)}; }
  else if (t == 2) { in_ = out_ = key = ${lin(0xbdb7aa)}; line = ${lin(0xe8e4da)}; }
  else if (t == 3) { in_ = ${lin(0xa19cad)}; out_ = ${lin(0xb27680)}; key = ${lin(0xab5f66)}; }
  else if (t == 4) { in_ = key = ${lin(0x71886c)}; out_ = ${lin(0x9a6250)}; }
  else if (t == 5) { in_ = key = ${lin(0x86a07e)}; out_ = ${lin(0x7d9674)}; }
  else if (t == 6) { in_ = key = ${lin(0x5d80a0)}; out_ = ${lin(0x7a9070)}; }
  else if (t == 7) { in_ = key = ${lin(0x93867c)}; out_ = ${lin(0x8d5145)}; }
  vec3 b = mix(mix(out_, in_, min(g.y, 1.0)), key, clamp(g.y - 1.0, 0.0, 1.0));
  float px = max(p.x, p.y), fine = 1.0 - smoothstep(0.015, 0.08, px), mid = 1.0 - smoothstep(0.08, 0.4, px), n = vnoise(w * 0.35), m = vnoise(w * 1.7);
  // Worn lines, grain, and on old asphalt the cracks.
  b = mix(b, line, g.x * (rough ? 0.62 + 0.30 * m : 0.94));
  b *= 0.93 + 0.08 * n + 0.04 * m + fine * (rough ? 0.14 : 0.06) * (h21(floor(w * 34.0)) - 0.5);
  if (k == 2 && (look & 4) != 0) { // crushed stone, dragged with a broom along the court
    b *= 0.96 + fine * 0.10 * (h21(floor(w * 60.0)) - 0.5) + 0.05 * mid * (vnoise(vec2(q.y * 5.0, q.x * 0.35)) - 0.5) + 0.06 * (vnoise(w * 0.21 + 9.0) - 0.5);
  }
  if (rough) b *= 1.0 - 0.30 * mid * (1.0 - smoothstep(0.0, 0.010 + px * 0.2, abs(vnoise(w * 0.33 + 40.0) - 0.5)));
  hold = 0.66;
  if (uSnow > 0.1) {
    // Somebody has been here with a broom: the lines are clear, a good hand to both sides, and so is the key. A little snow stays behind in the strokes.
    vec2 s = court(k, q, c.zw, max(p, vec2(0.035)), 0.115 + 0.07 * (vnoise(w * 2.1) - 0.5));
    float clear = max(s.x, k < 2 ? clamp(s.y - 1.0, 0.0, 1.0) : 0.0);
    hold = mix(hold, 0.16 + 0.24 * vnoise(vec2(w.x * 0.9 + w.y * 0.5, w.y * 5.0 - w.x * 3.4)) * fine, clear);
    edge = clear * (1.0 - clear) * 4.0 * mid;
  }
  if (uMarkOn.z > 0.5 && (uSnow > 0.1 || uMarkOn.w > 0.5)) {
    vec2 e = w - uMarkAt.xy; e = vec2(e.x * uMarkAt.z - e.y * uMarkAt.w, e.x * uMarkAt.w + e.y * uMarkAt.z) / uMarkOn.xy;
    if (max(abs(e.x), abs(e.y)) < 1.0) { float m = texture(uMarks, e * 0.5 + 0.5).r; hold *= 1.0 - 0.8 * m; if (uMarkOn.w > 0.5) b *= 1.0 - 0.26 * m; }
  }
  return b;
}
`;

/** Paving with its lines worked out per pixel, and everything solid that stands on it. */
const ground = lambert({
  name: 'court',
  vHead: `attribute vec4 pcol, cuv;\nvarying vec4 vCol, vC;${SHAKE}`,
  // Corners of a basket carry the place of its ring, and how much they give: the ring most, the foot of the post not at all.
  vBegin: `vCol = pcol; vC = cuv;
    if (cuv.w > 0.5 && int(pcol.a * 255.0 + 0.5) < ${EDGE}) { transformed += shaken(cuv.xy + modelMatrix[3].xz) * cuv.z; vC = vec4(0.0); }`,
  fHead: `varying vec4 vCol, vC;\nuniform sampler2D uMarks;\nuniform vec4 uMarkAt, uMarkOn;\n${LINES}`,
  color: `int k = int(vCol.a * 255.0 + 0.5);
    float hold = 0.9, edge = 0.0;
    vec3 c = pow(vCol.rgb, vec3(2.2));
    if (k >= ${PAVE}) c = paving(k - ${PAVE}, int(vCol.r * 255.0 + 0.5), vC, w, hold, edge);
    else if (k == ${EDGE}) { c *= 0.9 + 0.16 * vnoise(w * 3.0); hold = 0.8; }
    else if (k == 1) glow = LAMP * 3.0 * uNight;
    else if (k == 10) glow = skyAt(reflect(-V, n)) * (0.03 + 0.4 * pow(1.0 - abs(dot(n, V)), 4.0));
    diffuseColor.rgb = weathered(c, n, w, hold) * (1.0 - 0.2 * edge);`,
  glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0) * 0.9;',
  uniforms: { ...PAINT, ...JOLT },
});
// Win against the ground underneath even from high up.
ground.polygonOffset = true; ground.polygonOffsetFactor = -1; ground.polygonOffsetUnits = -6;

/** Nets. x, z of the basket the ball went through, seconds since, how hard; the same for a ball in a tennis net. */
export const NETS = { uSwish: { value: new THREE.Vector4(1e6, 0, 9, 0) }, uCaught: { value: new THREE.Vector4(1e6, 0, 9, 0) } };
const netting = lambert({
  name: 'courtnet',
  vHead: `attribute vec4 nuv, hub;\nvarying vec4 vN;\nuniform vec4 uSwish, uCaught;${SHAKE}`,
  vBegin: `vN = nuv;
    if (nuv.z < 0.5 || nuv.z > 2.5) {
      transformed += shaken(hub.xy);
      vec2 d = hub.xy - uSwish.xy;
      float t = uSwish.z, s = nuv.w;
      if (dot(d, d) < 0.05 && t < 2.0) {
        // The ball drags the net down and open, then the hem whips up and settles.
        float e = max(t - 0.13, 0.0), whip = sin(e * 14.0) * exp(-4.2 * e), drag = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.1, 0.24, t));
        transformed.y += uSwish.w * s * s * (0.27 * whip - 0.05 * drag);
        vec2 o = transformed.xz + modelMatrix[3].xz - hub.xy;
        transformed.xz += o * uSwish.w * (0.45 * drag * s - 0.55 * whip * s * (1.2 - s));
      }
    } else {
      vec2 d = transformed.xz + modelMatrix[3].xz - uCaught.xy;
      float t = uCaught.z;
      if (t < 2.0) transformed.xz += hub.zw * uCaught.w * 0.22 * sin(t * 13.0) * exp(-3.4 * t - dot(d, d) * 0.7) * (0.4 + 0.6 * nuv.w);
    }`,
  fHead: 'varying vec4 vN;\nfloat cord(float x, float th, float px) { float f = abs(fract(x + 0.5) - 0.5); return clamp((0.5 * th - f) / px + 0.5, 0.0, 1.0) * min(1.0, th * 1.4 / px); }',
  color: `int k = int(vN.z + 0.5);
    vec3 c = ${lin(0xf1eee4)};
    float a = 1.0;
    if (k == 4) { // a fence: diamonds as wide as a hand, an even veil from afar
      vec2 q = vec2(vN.x + vN.y, vN.x - vN.y) * 0.7071;
      float px = max(max(fwidth(q.x), fwidth(q.y)), 1e-4);
      a = mix(max(cord(q.x, 0.085, px), cord(q.y, 0.085, px)), 0.27, smoothstep(0.16, 0.45, px));
      c = ${lin(0x49534f)}; glow = skyAt(reflect(-V, n)) * 0.03;
    } else if (k == 0 || k == 3) { // cotton or chain, knotted into diamonds
      vec2 q = vec2(vN.x + vN.y, vN.x - vN.y);
      float th = k == 3 ? 0.17 : 0.15;
      float px = max(max(fwidth(q.x), fwidth(q.y)), 1e-4);
      a = max(max(cord(q.x, th, px), cord(q.y, th, px)), 0.62 * smoothstep(0.08, 0.3, px)); // from afar an even white that still shows against the trees
      if (k == 3) { c = ${lin(0xb4b8ba)} * (0.55 + 0.6 * step(0.5, fract(q.x * 2.5 + q.y * 1.5))); glow = skyAt(reflect(-V, n)) * 0.16; }
    } else if (k == 1) {
      c = ${lin(0x1a1f20)};
      float px = max(fwidth(vN.x), max(fwidth(vN.y), 1e-4));
      a = max(cord(vN.x, 0.13, max(fwidth(vN.x), 1e-4)), cord(vN.y, 0.13, max(fwidth(vN.y), 1e-4)));
      a = mix(a, 0.27, smoothstep(0.24, 0.5, px)); // an even grey before the mesh gets too fine to draw
    }
    if (a < 0.02) discard;
    diffuseColor = vec4(weathered(c, n, w, 0.25), a);`,
  uniforms: { ...NETS, ...JOLT },
}, { transparent: true, depthWrite: false, side: THREE.DoubleSide });

const WHITE = 0xf3f1ea, STEEL = 0x9ba0a2, ORANGE = 0xe0572a, BLACK = 0x2b2f32;

/** One basket, built where the middle of its ring is over the origin. +x points out into the court.
 *  S gets what throws a shadow, D the rest. */
function basket(S: Shape, D: Shape, h: Hoop, ox: number, y0: number, oz: number, look: { post: number; trim: number; pad: number }) {
  for (const q of [S, D]) q.at(h.x - ox, y0, h.z - oz, Math.atan2(-h.dz, h.dx));
  const f = -BOARD.at, n = 20, ring: number[][] = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; ring.push([Math.cos(a) * RING, RIM, Math.sin(a) * RING]); }
  D.tube(ring, Array(n + 1).fill(0.018), 5, ORANGE, 10, false); // twice as thick as a real one, or it is not there from ten steps away
  D.box((f - RING) / 2, RIM - 0.035, 0, Math.abs(f) - RING + 0.02, 0.05, 0.11, look.post, 0, 'k'); D.box(f + 0.008, RIM - 0.05, 0, 0.016, 0.13, 0.17, look.post, 0, 'k'); // the bracket is dark, or it looks like a ball stuck in the net
  // Board, its edge and the square over the ring.
  const mid = (BOARD.y0 + BOARD.y1) / 2, tall = BOARD.y1 - BOARD.y0, x = f - BOARD.thick / 2;
  S.box(x, mid, 0, BOARD.thick, tall, BOARD.half * 2, WHITE, 10);
  const strip = (y: number, z: number, sy: number, sz: number) => D.quad([f + 0.007, y - sy / 2, z + sz / 2], [f + 0.007, y - sy / 2, z - sz / 2], [f + 0.007, y + sy / 2, z - sz / 2], [f + 0.007, y + sy / 2, z + sz / 2], look.trim);
  strip(BOARD.y0 + 0.025, 0, 0.05, 1.8); strip(BOARD.y1 - 0.025, 0, 0.05, 1.8);
  for (const s of [-1, 1]) { strip(mid, s * 0.875, tall, 0.05); strip(RIM + 0.21, s * 0.28, 0.46, 0.05); }
  strip(RIM + 0.415, 0, 0.05, 0.61); strip(RIM + 0.005, 0, 0.05, 0.61);
  // Post with a bent neck.
  const b = -h.back, r = 0.062, e = f - BOARD.thick;
  S.tube([[b, -0.2, 0], [b, 2.75, 0], [b + 0.07, 3.08, 0], [b + 0.32, 3.32, 0], [e, 3.4, 0]], [r, r, r, r, 0.05], 6, look.post, 0, false);
  D.beam([b + 0.03, 2.7, 0], [e, 3.02, 0], 0.045, look.post);
  D.box(e - 0.02, 3.37, 0, 0.04, 0.34, 0.5, look.post, 0, 'f');
  D.cyl(b, 0, -0.1, 0.05, 0.17, 0.15, 6, STEEL);
  if (look.pad) D.cyl(b, 0, 0.12, 1.85, 0.125, 0.125, 7, look.pad);
}

/** Growing buffers for the nets: position, normal, pattern, hub. */
class Webs {
  pos: number[] = []; nrm: number[] = []; nuv: number[] = []; hub: number[] = []; idx: number[] = [];
  private v = 0;
  vert(p: number[], n: number[], q: number[], h: number[]) { this.pos.push(...p); this.nrm.push(...n); this.nuv.push(...q); this.hub.push(...h); return this.v++; }
  quad(a: number, b: number, c: number, d: number) { this.idx.push(a, b, c, a, c, d); }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('nuv', new THREE.Float32BufferAttribute(this.nuv, 4)); g.setAttribute('hub', new THREE.Float32BufferAttribute(this.hub, 4));
    g.setIndex(this.idx);
    const m = new THREE.Mesh(g, netting);
    m.renderOrder = 6;
    return m;
  }
}

/** The bag under a ring. */
function bag(B: Webs, h: Hoop, ox: number, oz: number, chain: boolean) {
  const N = 10, rows: [number, number][] = [[0, 0.232], [0.13, 0.196], [0.28, 0.16], [0.45, 0.16]], ids: number[][] = [];
  rows.forEach(([y, r], j) => {
    ids.push([]);
    for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); ids[j].push(B.vert([h.x - ox + c * r, h.y - 0.012 - y, h.z - oz + s * r], [c, 0.1, s], [(i / N) * 12, y / 0.105, chain ? 3 : 0, y / 0.45], [h.x, h.z, 0, 0])); }
    if (j) for (let i = 0; i < N; i++) B.quad(ids[j - 1][i], ids[j - 1][i + 1], ids[j][i + 1], ids[j][i]);
  });
}

/** Net across a court, with the band along its top and the strap in the middle. */
function across(B: Webs, c: Court, ox: number, oz: number, end: number, mid: number, post: number) {
  const n = 4, [dx, dz] = c.dir(1, 0), top = (v: number) => mid + (post - mid) * Math.abs(v / end) ** 1.4;
  let was: number[] | null = null;
  for (let i = 0; i <= n; i++) {
    const v = -end + (2 * end * i) / n, [x, z] = c.world(0, v), y = c.y(0, v), t = top(v), q = v / 0.045, at = (h: number, kind: number, f: number, off = 0) => B.vert([x - ox + dx * off, y + h, z - oz + dz * off], [dx, 0, dz], [q, h / 0.045, kind, f], [0, 0, dx, dz]);
    const row = [at(0.03, 1, 0.1), at(t - 0.05, 1, 1), at(t - 0.055, 2, 1, 0.006), at(t + 0.004, 2, 1, 0.006), at(t + 0.004, 2, 1, -0.006), at(t - 0.055, 2, 1, -0.006)];
    if (was) for (const [a, b] of [[0, 1], [2, 3], [3, 4], [4, 5]]) B.quad(was[a], row[a], row[b], was[b]);
    was = row;
  }
  // Strap.
  const y = c.y(0, 0), s = [-0.025, 0.025].map((v) => { const [x, z] = c.world(0, v); return [B.vert([x - ox + dx * 0.009, y, z - oz + dz * 0.009], [dx, 0, dz], [0, 0, 2, 0.1], [0, 0, dx, dz]), B.vert([x - ox + dx * 0.009, y + mid, z - oz + dz * 0.009], [dx, 0, dz], [0, 0, 2, 1], [0, 0, dx, dz])]; });
  B.quad(s[0][0], s[1][0], s[1][1], s[0][1]);
}

/** A racket standing at the origin, handle down, 0.69 m long. The strings face local x. */
export function racket(S: Shape, frame: number) {
  const n = 14, ring: number[][] = [], hx = 0.52, rx = 0.165, rz = 0.125;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; ring.push([0, hx - Math.cos(a) * rx, Math.sin(a) * rz]); }
  S.tube(ring, Array(n + 1).fill(0.0115), 4, frame, 0, false);
  for (const s of [-1, 1]) S.beam([0, 0.23, 0], [0, 0.385, s * 0.062], 0.017, frame);
  S.tube([[0, 0, 0], [0, 0.2, 0], [0, 0.24, 0]], [0.018, 0.0165, 0.013], 6, 0x27292b);
  const line = (y0: number, z0: number, y1: number, z1: number) => { const d = z0 === z1 ? [0, 0, 0.0028] : [0, 0.0028, 0], p = (y: number, z: number, k: number) => [0, y + d[1] * k, z + d[2] * k]; S.quad(p(y0, z0, -1), p(y1, z1, -1), p(y1, z1, 1), p(y0, z0, 1), 0xefece0, 0, true); };
  for (let i = -2; i <= 2; i++) { const z = i * 0.041, q = rx * Math.sqrt(1 - (z / rz) ** 2) - 0.008; line(hx - q, z, hx + q, z); }
  for (let i = -3; i <= 3; i++) { const y = i * 0.042, q = rz * Math.sqrt(1 - (y / rx) ** 2) - 0.008; line(hx + y, -q, hx + y, q); }
}

/** The same with half the corners, for one that is not in the player's hand. */
export function plain(S: Shape, frame: number, n = 10) {
  const ring: number[][] = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; ring.push([0, 0.52 - Math.cos(a) * 0.165, Math.sin(a) * 0.125]); }
  S.tube(ring, Array(n + 1).fill(0.013), 3, frame, 0, false);
  S.tube([[0, 0, 0], [0, 0.23, 0]], [0.018, 0.016], 4, 0x27292b); S.tube([[0, 0.22, 0], [0, 0.37, 0]], [0.013, 0.016], 4, frame, 0, false);
  for (const z of [-0.045, 0.045]) { const q = 0.15 * Math.sqrt(1 - (z / 0.125) ** 2); S.quad([0, 0.52 - q, z - 0.004], [0, 0.52 + q, z - 0.004], [0, 0.52 + q, z + 0.004], [0, 0.52 - q, z + 0.004], 0xefece0, 0, true); }
  for (const y of [-0.07, 0, 0.07]) { const q = 0.115 * Math.sqrt(1 - (y / 0.165) ** 2); S.quad([0, 0.516 + y, q], [0, 0.516 + y, -q], [0, 0.524 + y, -q], [0, 0.524 + y, q], 0xefece0, 0, true); }
}

/** The shadow of a racket. */
export function blade(S: Shape) { S.tube([[0, 0, 0], [0, 0.38, 0]], [0.018, 0.016], 3, 0, 0, false); for (const d of [1, -1]) S.disc(d * 0.008, 0.52, 0, 0.145, 6, 0, 0, d); }

/** A pickleball paddle, 0.40 m long, standing on its handle like the racket. Its middle is where the middle of the strings would be for a hand that holds it higher up. */
export function paddle(S: Shape, color: number, far = false) {
  const n = far ? 8 : 14, h = 0.125, w = 0.098, y = 0.265, at = (i: number, d: number, k = 1) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 0.42; return [d, y + Math.sign(s) * Math.abs(s) ** e * h * k, Math.sign(c) * Math.abs(c) ** e * w * k]; };
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i, 0.0075), at(i + 1, 0.0075), at(i + 1, -0.0075), at(i, -0.0075)];
    S.quad(d, c, b, a, 0xe9e6dc); // the edge
    for (const f of [1, -1]) { const m = [0.0075 * f, y, 0], p = at(i, 0.0075 * f), q = at(i + 1, 0.0075 * f); if (f > 0) S.quad(m, q, p, m, color); else S.quad(m, p, q, m, color); }
  }
  S.tube([[0, 0, 0], [0, 0.12, 0], [0, 0.15, 0]], [0.0165, 0.0155, 0.013], far ? 4 : 6, 0x27292b);
}

/** Where the racket leans, in the court's frame: just outside the net post. */
export const postAt = (c: Court) => c.w + Math.min(0.914, Math.max(0.12, Math.min(c.m[2], c.m[3]) - 0.15));

/** Hands for whoever adds something to a group of courts, so that it is drawn along with it: `S` for what throws a shadow, `D` for the rest, both around the middle of the
 *  group. `block` belongs around everything drawn into S: where it is, how wide and how high. `link` is a piece of chain-link from one foot to another. */
export interface Hands { S: Shape; D: Shape; ox: number; oz: number; block(x: number, z: number, y: number, r: number, h: number, draw: () => void): void; link(a: number[], b: number[], lo: number, hi: number, at: number): void }

export interface Look { near: THREE.Mesh; far: THREE.Mesh; nets: THREE.Mesh | null; solids: Solids; floors: Floors }

/** Paint of the courts in the parks, from photos of 2025, by number of the group: 1 brick red on green (Wicker Park, Stanton, Seward), 2 bare concrete (Hamlin, Wrightwood, South Lakeview, Oz Park), 3 gray and pink
 *  (South Field), 4 green on red (tennis in Hamlin Park), 5 green on green (Clemente, Oz Park), 6 blue on green (Jonquil, Waveland north), 7 worn gray on red (Waveland south). */
const COATS: Record<number, number> = { 0: 5, 5: 4, 6: 2, 8: 1, 9: 2, 15: 2, 17: 6, 21: 2, 25: 1, 26: 1, 27: 5, 29: 6, 30: 7, 33: 1, 35: 3 };
/** Everything of a group of courts that stands still. `more` adds what stands beside them. */
export function furnish(g: Group, clay = false, more?: (h: Hands) => void): Look {
  const ox = g.x, oz = g.z, pos: number[] = [], nrm: number[] = [], col: number[] = [], cuv: number[] = [], idx: number[] = [], floors = new Floors(), solids: Solids = { prisms: [], segs: [], posts: [] }, webs = new Webs();
  const scheme = (g.id * 7 + 3) % 5; // blue on green most often
  let v = 0;
  const vert = (x: number, y: number, z: number, nx: number, ny: number, nz: number, code: number, c: number[], q: number[]) => { pos.push(x - ox, y, z - oz); nrm.push(nx * 127, ny * 127, nz * 127, 0); col.push(c[0], c[1], c[2], code); cuv.push(...q); return v++; };
  for (const c of g.courts) {
    const [a, b, d, e] = c.ends, look = (c.flags & ASPHALT && c.kind <= HALF ? 8 : 0) + (scheme === 1 ? 1 : scheme === 4 ? 2 : 0) + (clay && c.kind === TENNIS ? 4 : (COATS[g.id] ?? 0) * 16), grid: number[][] = [], P: [number, number, number][][] = [];
    for (let i = 0; i <= c.nu; i++) {
      grid.push([]); P.push([]);
      for (let j = 0; j <= c.nv; j++) {
        const u = a + ((b - a) * i) / c.nu, w = d + ((e - d) * j) / c.nv, [x, z] = c.world(u, w), y = c.node(i, j);
        P[i].push([x, y, z]);
        grid[i].push(vert(x, y, z, 0, 1, 0, PAVE + c.kind, [look, 0, 0], [u, w, c.l, c.w]));
      }
    }
    for (let i = 0; i < c.nu; i++) for (let j = 0; j < c.nv; j++) {
      idx.push(grid[i][j], grid[i + 1][j + 1], grid[i + 1][j], grid[i][j], grid[i][j + 1], grid[i + 1][j + 1]);
      floors.tri3(P[i][j], P[i + 1][j], P[i + 1][j + 1], 0.2, C.PAVED).tri3(P[i][j], P[i + 1][j + 1], P[i][j + 1], 0.2, C.PAVED);
    }
    // The edge of the slab, down into the ground.
    const rim = [...P.map((r) => r[0]), ...P[c.nu].slice(1), ...P.map((r) => r[c.nv]).reverse().slice(1), ...P[0].slice(1, -1).reverse()], conc = [0xb4, 0xb0, 0xa6];
    rim.forEach((p, i) => {
      const q = rim[(i + 1) % rim.length], l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, mx = (p[0] + q[0]) / 2 + (q[2] - p[2]) / l * 0.2, mz = (p[2] + q[2]) / 2 - (q[0] - p[0]) / l * 0.2;
      if (g.courts.some((o) => o !== c && !o.off(mx, mz))) return; // runs on into the next court
      const nx = (q[2] - p[2]) / l, nz = -(q[0] - p[0]) / l, k = [vert(p[0], p[1] - 0.45, p[2], nx, 0, nz, EDGE, conc, [0, 0, 0, 0]), vert(q[0], q[1] - 0.45, q[2], nx, 0, nz, EDGE, conc, [0, 0, 0, 0]), vert(q[0], q[1], q[2], nx, 0, nz, EDGE, conc, [0, 0, 0, 0]), vert(p[0], p[1], p[2], nx, 0, nz, EDGE, conc, [0, 0, 0, 0])];
      idx.push(k[0], k[2], k[1], k[0], k[3], k[2]);
    });
  }

  const limber: [Hoop, number, number, number, number][] = []; // corners that belong to a basket, in S and in D
  const S = new Shape(), D = new Shape(), posts = (x: number, z: number, y: number, r: number, h: number) => solids.posts.push({ x, z, r, y0: y - 0.2, y1: y + h }), dark: Block[] = []; // what throws a shadow, piece by piece
  const cast = (x: number, z: number, y: number, r: number, h: number, from: number) => { dark.push({ from, to: S.idx.n, x, y, z, r, h }); };
  const wall = (ax: number, az: number, bx: number, bz: number, y0: number, y1: number) => solids.segs.push({ ax, az, bx, bz, y0, y1, minX: Math.min(ax, bx), maxX: Math.max(ax, bx), minZ: Math.min(az, bz), maxZ: Math.max(az, bz) });
  for (const c of g.courts) {
    const from = S.idx.n;
    if (c.kind <= HALF) {
      const rough = !!(c.flags & ASPHALT), look = { post: rough ? 0x3d4346 : scheme % 2 ? 0x2f5945 : BLACK, trim: rough ? 0x2c3033 : 0xc23a2c, pad: c.flags & LIT && !rough ? (scheme % 2 ? 0x2f5945 : 0x24406e) : 0 };
      for (const h of c.hoops) {
        const sv = S.v, dv = D.v;
        basket(S, D, h, ox, h.y - RIM, oz, look);
        limber.push([h, sv, S.v, dv, D.v]);
        bag(webs, h, ox, oz, !!(c.flags & CHAIN));
        posts(h.x - h.dx * h.back, h.z - h.dz * h.back, h.y - RIM, look.pad ? 0.13 : 0.08, 3.4);
        // The board, for whoever flies into it.
        const s0 = -BOARD.at, s1 = s0 - BOARD.thick - 0.05, ring = new Float32Array([[s0, 0.9], [s0, -0.9], [s1, -0.9], [s1, 0.9]].flatMap(([s, l]) => [h.x + h.dx * s - h.dz * l, h.z + h.dz * s + h.dx * l]));
        solids.prisms.push({ minX: Math.min(ring[0], ring[2], ring[4], ring[6]), maxX: Math.max(ring[0], ring[2], ring[4], ring[6]), minZ: Math.min(ring[1], ring[3], ring[5], ring[7]), maxZ: Math.max(ring[1], ring[3], ring[5], ring[7]), z0: h.y - 0.15, z1: h.y + 0.9, rings: [ring], style: -1 });
      }
      cast(c.x, c.z, c.y(0, 0), Math.hypot(c.l, c.w), 4, from);
      continue;
    }
    const tennis = c.kind === TENNIS, end = tennis ? postAt(c) : c.w + Math.min(0.31, Math.max(0.05, Math.min(c.m[2], c.m[3]) - 0.1)), k = tennis ? c.l / 11.885 : 1, hi = tennis ? POST * (0.6 + 0.4 * k) : 0.914, lo = tennis ? NET * (0.6 + 0.4 * k) : 0.864;
    across(webs, c, ox, oz, end - 0.03, lo, hi);
    for (const s of [-1, 1]) {
      const [x, z] = c.world(0, s * end), y = c.y(0, s * end);
      S.at(x - ox, y, z - oz, c.a);
      S.cyl(0, 0, -0.1, hi + 0.02, 0.042, 0.042, 5, tennis ? 0x2f4a3c : 0x33383b);
      posts(x, z, y, 0.05, hi);
    }
    const [ax, az] = c.world(0, -end), [bx, bz] = c.world(0, end), y = c.y(0, 0);
    wall(ax, az, bx, bz, y - 0.3, y + lo);
    cast(c.x, c.z, y, end, 1.1, from);
  }
  for (const [x, z] of g.masts) {
    const c = g.courts.reduce((p, q) => (p.off(x, z) < q.off(x, z) ? p : q)), y = c.at(x, z) - 0.1, a = Math.atan2(-(g.z - z), g.x - x);
    const from = S.idx.n;
    S.at(x - ox, y, z - oz, a); D.at(x - ox, y, z - oz, a);
    S.cyl(0, 0, -0.3, 9.4, 0.12, 0.07, 5, 0x4a5254, 0, false);
    S.box(0.12, 9.42, 0, 0.12, 0.1, 1.5, 0x4a5254, 0, 'lr');
    cast(x, z, y, 0.8, 9.5, from);
    for (const s of [-0.48, 0.48]) { D.box(0.34, 9.36, s, 0.42, 0.13, 0.5, 0x3a4042, 0, 'b'); D.quad([0.15, 9.285, s - 0.2], [0.54, 9.285, s - 0.2], [0.54, 9.285, s + 0.2], [0.15, 9.285, s + 0.2], 0xfff2d8, 1); }
    posts(x, z, y, 0.13, 9.4);
  }

  more?.({
    S, D, ox, oz, block(x, z, y, r, h, draw) { const from = S.idx.n; draw(); cast(x, z, y, r, h, from); },
    link(a, b, lo, hi, at) {
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = [(b[2] - a[2]) / l, 0, (a[0] - b[0]) / l], v = (p: number[], h: number, d: number) => webs.vert([p[0], p[1] + h, p[2]], n, [d / 0.075, h / 0.075, 4, 0], [1e5, 1e5, 0, 0]);
      webs.quad(v(a, lo, at), v(b, lo, at + l), v(b, hi, at + l), v(a, hi, at));
    },
  });

  // Put it together: paving first, so that it alone can be shown from far away, and what throws a shadow last.
  const parts = [D.done(), S.done()], n = v + D.v + S.v, m = idx.length + parts[0].idx.length, P = new Float32Array(n * 3), N = new Int8Array(n * 4), K = new Uint8Array(n * 4), Q = new Float32Array(n * 4), I = new Uint32Array(m + parts[1].idx.length);
  P.set(pos); N.set(nrm); K.set(col); Q.set(cuv); I.set(idx);
  let at = v, k = idx.length;
  for (const G of parts) { P.set(G.pos, at * 3); N.set(G.nrm, at * 4); K.set(G.col, at * 4); for (let i = 0; i < G.idx.length; i++) I[k++] = G.idx[i] + at; at += G.pos.length / 3; }
  for (const [h, s0, s1, d0, d1] of limber) for (const [from, to, off] of [[d0, d1, v], [s0, s1, v + D.v]]) for (let i = from + off; i < to + off; i++) {
    const x = P[i * 3] + ox - h.x, z = P[i * 3 + 2] + oz - h.z, out = Math.max(0, Math.min(1, (x * h.dx + z * h.dz + h.back) / h.back)), up = Math.max(0, Math.min(1, (P[i * 3 + 1] - h.y + RIM) / RIM));
    Q[i * 4] = h.x - ox; Q[i * 4 + 1] = h.z - oz; Q[i * 4 + 2] = up * up * (0.15 + 0.85 * out); Q[i * 4 + 3] = 1;
  }
  const shared = { p: new THREE.BufferAttribute(P, 3), n: new THREE.BufferAttribute(N, 4, true), k: new THREE.BufferAttribute(K, 4, true), q: new THREE.BufferAttribute(Q, 4), i: new THREE.BufferAttribute(I, 1) };
  const geo = (count: number) => {
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', shared.p); b.setAttribute('normal', shared.n); b.setAttribute('pcol', shared.k); b.setAttribute('cuv', shared.q);
    b.setIndex(shared.i); b.setDrawRange(0, count);
    b.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, g.courts[0].y(0, 0) + 3, 0), g.r + 12);
    return b;
  };
  const near = new THREE.Mesh(geo(I.length), ground), far = new THREE.Mesh(geo(idx.length), ground);
  near.castShadow = near.receiveShadow = far.receiveShadow = true;
  for (const q of [near, far]) q.position.set(ox, 0, oz);
  near.onBeforeShadow = (_r, _o, eye, map) => { const [a, b] = needed(dark, eye, map); near.geometry.setDrawRange(m + a, b - a); };
  near.onAfterShadow = () => { near.geometry.setDrawRange(0, I.length); };
  let nets: THREE.Mesh | null = null;
  if (webs.idx.length) { nets = webs.mesh(); nets.position.set(ox, 0, oz); }
  return { near, far, nets, solids, floors };
}
