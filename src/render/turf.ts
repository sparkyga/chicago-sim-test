import * as THREE from 'three';
import { COVER, EDGE, PAGES, WALL, WIDE } from '../world/build/cover';
import { BANK } from '../world/build/drift';
import { C } from '../world/classes';
import { NOISE, NOISE_GLSL, noise } from './noise';

/** The cover maps of all loaded chunks (see build/cover.ts) in one texture, found through a table with one texel per chunk. */
export const TURF = { uCover: { value: null as THREE.DataArrayTexture | null }, uLayer: { value: null as THREE.DataTexture | null }, ...NOISE };

const PAGE = COVER * COVER * 4 * PAGES;
/** Metres over which a new page comes to what its neighbors have. */
const MEET = 9;

export class Covers {
  private table: Uint8Array;
  private at = new Map<number, number>();
  private free: number[] = [];
  private data!: Uint8Array;
  private room = 0;
  constructor(private nx: number, nz: number) {
    noise();
    this.table = new Uint8Array(nx * nz);
    const t = new THREE.DataTexture(this.table as Uint8Array<ArrayBuffer>, nx, nz, THREE.RedFormat); t.unpackAlignment = 1; t.needsUpdate = true;
    TURF.uLayer.value = t;
    this.grow(20);
  }
  private send(l: number) { for (let p = 0; p < PAGES; p++) TURF.uCover.value!.addLayerUpdate(l * PAGES + p); }
  private grow(room: number) {
    const d = new Uint8Array(room * PAGE); if (this.data) d.set(this.data);
    for (let i = room - 1; i >= this.room; i--) this.free.push(i);
    this.data = d; this.room = room; TURF.uCover.value?.dispose();
    const t = new THREE.DataArrayTexture(d as Uint8Array<ArrayBuffer>, COVER, COVER, room * PAGES); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    TURF.uCover.value = t;
    for (const l of this.at.values()) this.send(l);
  }
  page(k: number) { const l = this.at.get(k); return l === undefined ? undefined : this.data.slice(l * PAGE, (l + 1) * PAGE); }
  /** A chunk does not know what stands beyond its end: the shade along a wall, or behind a house, would stop there along a line. So a new page takes over what its neighbors have at the
   *  border, and the difference fades away over some metres. Only the new page changes, or every chunk would send five of them. Not for how far the curb is and how wide the street:
   *  the tracks of the tires follow these. */
  private meet(k: number, d: Uint8Array) {
    const M = COVER, i = k % this.nx, all = this.data;
    for (const [n, side] of [[k - 1, 0], [k + 1, 1], [k - this.nx, 2], [k + this.nx, 3]]) {
      if (side === 0 && !i || side === 1 && i === this.nx - 1) continue; const l = this.at.get(n); if (l === undefined || n === k) continue;
      const step = (side & 2 ? M : 1) * (side & 1 ? -1 : 1), along = side & 2 ? 1 : M, first = side & 1 ? (side & 2 ? M * (M - 1) : M - 1) : 0, last = first + (M - 1) * step;
      for (let p = 0; p < PAGES; p++) for (let q = 0; q < M; q++) for (let c = 1; c < 4; c++) {
        const o = (p * M * M + first + q * along) * 4 + c, by = all[l * PAGE + (p * M * M + last + q * along) * 4 + c] - d[o]; if (by > -3 && by < 3) continue;
        for (let m = 0; m < MEET; m++) { const x = o + m * step * 4; d[x] = Math.max(0, Math.min(255, d[x] + by * (1 - m / MEET))); }
      }
    }
  }
  /** A chunk that is there already gets another page. */
  add(k: number, d: Uint8Array) {
    this.meet(k, d);
    const was = this.at.get(k); if (was !== undefined) { this.data.set(d, was * PAGE); this.send(was); TURF.uCover.value!.needsUpdate = true; return; }
    if (!this.free.length) this.grow(Math.min(128, this.room + 12)); // a table entry is a byte, and layers are not endless either
    const l = this.free.pop(); if (l === undefined) return;
    this.data.set(d, l * PAGE); this.at.set(k, l);
    this.send(l); TURF.uCover.value!.needsUpdate = true; // only these pages go to the graphics card
    this.table[k] = l + 1; TURF.uLayer.value!.needsUpdate = true;
  }
  remove(k: number) { const l = this.at.get(k); if (l === undefined) return; this.at.delete(k); this.free.push(l); this.table[k] = 0; TURF.uLayer.value!.needsUpdate = true; }
}

/** What soft ground looks like through the year (sRGB). Between two days the colours are mixed. */
const LAND: [number[], [number, number][]][] = [
  [[C.LAWN, C.GRASS], [[0, 0x8f8c60], [70, 0x928f5f], [98, 0x8aa85a], [125, 0x7fb858], [180, 0x8ab463], [235, 0x97b266], [270, 0x8ab362], [305, 0x8bab60], [332, 0x8e9c60], [352, 0x8f8c60]]],
  [[C.PITCH], [[0, 0x8a8c5e], [70, 0x8c8e5e], [98, 0x80a75a], [125, 0x74b05a], [180, 0x7dae60], [270, 0x7dae60], [305, 0x80a45e], [352, 0x8a8c5e]]],
  [[C.MEADOW], [[0, 0xa39070], [80, 0x988868], [108, 0x8f9a56], [135, 0x86a858], [190, 0x8da75c], [230, 0x9fa462], [265, 0xaba06a], [298, 0xaa9068], [330, 0xa58d66]]],
  [[C.WOODS], [[0, 0x7d6749], [95, 0x7a6848], [122, 0x6f8f52], [150, 0x5f8f53], [240, 0x648f50], [285, 0x86813f], [308, 0x96703a], [335, 0x826a48]]],
  [[C.FLOWERS], [[0, 0x6a543c], [92, 0x6f6a42], [105, 0x8f9a56], [150, 0x7fa055], [270, 0x86984f], [305, 0x7c7446], [325, 0x6a543c]]],
];
const lin = (h: number) => new THREE.Color().setHex(h, THREE.SRGBColorSpace), mixed = new THREE.Color();
/** Give the classes of soft ground their colour of the day. */
export function dressLand(pal: THREE.Vector3[], day: number) {
  for (const [ks, Y] of LAND) {
    let i = Y.length - 1; while (i > 0 && Y[i][0] > day) i--;
    const a = Y[i], b = Y[(i + 1) % Y.length], end = i + 1 < Y.length ? b[0] : 366 + b[0];
    mixed.lerpColors(lin(a[1]), lin(b[1]), Math.min(1, Math.max(0, (day - a[0]) / (end - a[0]))));
    for (const k of ks) pal[k].set(mixed.r, mixed.g, mixed.b);
  }
}

/** What grows and lies on the ground. `m`: metres to the next surface, crown overhead, nearness of a trunk, metres to a wall or to water.
 *  `o`: half the width of what one is on, share of meadow, share of woods, shade behind a building. */
export const TURF_GLSL = /* glsl */ `
uniform mediump sampler2DArray uCover;
uniform sampler2D uLayer;
uniform float uFallen, uBloom, uFall, uGreen, uDeep;
uniform vec2 uWind;
${NOISE_GLSL}
void coverAt(vec2 w, out vec4 m, out vec4 o) {
  vec2 g = (w - uGrid.xy) / uGrid.z;
  m = vec4(4.0, 0.0, 0.0, ${WALL.toFixed(1)}); o = vec4(6.0, 0.0, 0.0, 0.0);
  if (g.x < 0.0 || g.y < 0.0 || g.x >= uGrid.w || g.y >= uGrid.w) return;
  float l = texelFetch(uLayer, ivec2(g), 0).r * 255.0;
  if (l < 0.5) return;
  l = (l - 1.0) * ${PAGES.toFixed(1)} + 0.01;
  m = textureLod(uCover, vec3(fract(g), l), 0.0) * vec4(${EDGE.toFixed(1)}, 1.0, 1.0, ${WALL.toFixed(1)});
  o = textureLod(uCover, vec3(fract(g), l + 1.0), 0.0) * vec4(${WIDE.toFixed(1)}, 1.0, 1.0, 1.0);
}
/** The share of the sky over a spot: see gSky. */
float skyOver(int k, vec4 m, vec4 o) { return 1.0 - max(k == 16 ? 0.0 : 0.40 * exp(-m.w * 0.75), 0.42 * smoothstep(0.80, 0.97, o.w)) - 0.20 * m.y; }
const vec3 SOIL = vec3(0.150, 0.098, 0.056), SNOW = vec3(0.94, 0.97, 1.015);
bool roadway(int k) { return k == 1 || k == 2 || k == 30 || k == 31 || k == 32; }
bool soft(int k) { return k >= 11 && k <= 15 || k == 19 || k == 24; }
bool drive(int k) { return k == 3 || k == 4 || k == 5 || k == 38; }
const mat2 TURN = mat2(0.809, 0.588, -0.588, 0.809);
/** Small flat things strewn over the ground, one to a cell. x: how much of this spot one covers, y: a number of its own, z: across it, w: along it. */
vec4 strewn(vec2 w, float cell, float share, float size, float slim, float px) {
  vec2 q = w / cell, i = floor(q), f = fract(q) - 0.5;
  float r = h21(i + 3.0);
  if (r > share) return vec4(0.0);
  vec2 d = f - (vec2(h21(i + 11.0), h21(i + 23.0)) - 0.5) * 0.7;
  float a = r / share * 6.2832; size *= 0.65 + 0.5 * h21(i + 57.0);
  d = vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a)) / size;
  float e = abs(d.x) - slim * (1.0 - d.y * d.y), b = px / cell / size; // two arcs that meet in a point at both ends
  return vec4((1.0 - smoothstep(-b, b, e)) * step(abs(d.y), 1.0), h21(i + 41.0), d);
}
/** Footprints in wandering lines: metres to the edge of the nearest one, below 0 inside. */
float prints(vec2 w, float lane, float share) {
  vec2 q = vec2(w.x + lane * 0.9 * noise4(w, 170.0).r + lane * 0.5 * noise4(w.yx, 60.0).r, w.y) / vec2(lane, 0.71), i = floor(q), f = fract(q) - 0.5;
  if (h21(vec2(i.x, floor(i.y / 26.0)) + 5.0) > share) return 1.0;
  float side = mod(i.y, 2.0) - 0.5;
  f = vec2(f.x * lane + side * 0.21 - 0.05 * (h21(i) - 0.5), f.y * 0.71 + 0.08 * (h21(i + 9.0) - 0.5));
  return length(vec2(f.x + 0.02 * side * sign(f.y), f.y * 0.42)) - 0.052;
}
void turf(inout vec3 c, int k, vec2 w, float px, vec4 m, vec4 o, vec3 A, vec4 B, vec4 F) {
  float fine = 1.0 - smoothstep(0.012, 0.06, px), mid = 1.0 - smoothstep(0.1, 0.5, px);
  if (soft(k)) {
    // Meadow and the floor of a wood begin where they like, not along a line.
    float edge = (B.g - 0.5) * 0.7 + (B.b - 0.5) * 0.5, meadow = 0.0, woods = 0.0;
    if (k <= 14) { meadow = smoothstep(0.40, 0.60, o.y + edge); woods = smoothstep(0.40, 0.60, o.z - edge); c = mix(mix(uPal[11], uPal[14], woods), uPal[13], meadow); }
    // No lawn is one colour: drier and lusher patches, darker in the shade of a crown and behind a house, bare where feet and roots leave nothing.
    float dry = smoothstep(0.50, 0.74, A.r * 0.55 + 0.45 * A.b), lush = smoothstep(0.52, 0.72, A.g * 0.7 + 0.3 * B.r), shade = max(m.y, o.w * 0.7);
    c = mix(c, c * vec3(1.17, 1.00, 0.76), dry * (0.25 + 0.55 * uGreen) * (1.0 - shade * 0.7) * (1.0 - 0.7 * meadow));
    c = mix(c, c * mix(vec3(0.92, 0.98, 0.92), vec3(0.80, 0.94, 0.77), uGreen), max(lush * 0.7, shade * 0.6));
    c *= 1.0 + mid * (0.16 * (B.b - 0.5) + 0.13 * (B.a - 0.5)) + fine * (0.20 * (F.g - 0.5) + 0.34 * (F.b - 0.5) + 0.30 * (F.a - 0.5));
    if (k == 12 && o.x > 5.0) c *= 1.0 + 0.045 * uGreen * (1.0 - smoothstep(0.4, 1.6, px)) * sign(sin((w.x * 0.93 + w.y * 0.36) * 1.9)) * smoothstep(1.0, 3.0, m.x) * (1.0 - m.y) * (1.0 - meadow) * (1.0 - woods);
    if (k == 19) { float e = max(px * 0.6, 0.06); vec2 q = abs(fract(vec2(w.x, w.y) / 11.0) - 0.5) * 11.0 - 2.75; c *= 1.0 + (0.035 + 0.05 * uGreen) * (smoothstep(-e, e, q.x) - 0.5) * 1.6 + 0.03 * uGreen * (smoothstep(-e, e, q.y) - 0.5); } // sports fields are mown in bands
    if (meadow > 0.0) c = mix(c, c * mix(vec3(0.76, 0.84, 0.76), vec3(1.18, 1.10, 0.96), B.g), meadow * (0.45 + 0.3 * mid));
    if (woods > 0.0) c = mix(c, mix(c, SOIL * 1.9, 0.42), woods * smoothstep(0.44, 0.66, B.g * 0.6 + 0.4 * A.b));
    if (k == 15) c = mix(SOIL * 1.25, c, smoothstep(0.42, 0.60, B.b));
    float r = (1.0 - m.z) * 3.0, ring = m.z > 0.0 ? 1.0 - smoothstep(0.35, 0.95, r + (B.b - 0.5) * 0.7) : 0.0;
    float worn = (1.0 - smoothstep(0.02, 0.42, m.x + (B.b - 0.5) * 0.5)) * smoothstep(0.42, 0.62, B.r) * (k == 15 ? 0.0 : 0.75);
    if (k == 11 && o.x < 2.6) worn = max(worn, smoothstep(0.60, 0.74, B.r * 0.6 + B.g * 0.4) * 0.6 * smoothstep(3.0, 4.5, m.w)); // dogs and feet on the strip along the street
    float bed = k == 11 ? (1.0 - smoothstep(0.35, 0.60, m.w + (B.b - 0.5) * 0.3)) * 0.85 : 0.0, bare = max(max(ring * 0.9, worn), bed);
    c = mix(c, SOIL * (0.80 + 0.35 * B.b + fine * 0.5 * (F.a - 0.3)), bare);
    if (uBloom > 0.0 && k != 24) { // clover and dandelions
      float where = smoothstep(0.50, 0.70, A.b) * (1.0 - bare) * (1.0 - meadow) * uBloom;
      vec4 a = strewn(w, 0.17, 0.40 * where, 0.13, 0.9, px), b = strewn(w + 7.7, 0.12, 0.45 * where * smoothstep(0.5, 0.6, B.r), 0.13, 0.9, px);
      c = mix(c, vec3(0.80, 0.58, 0.03), a.x * mid); c = mix(c, vec3(0.70, 0.69, 0.62), b.x * mid);
      c = mix(c, vec3(0.62, 0.55, 0.12), 0.05 * where * (1.0 - mid));
    }
  } else if (k == 16) {
    float wet = 1.0 - smoothstep(0.6, 2.2, m.w + (B.b - 0.5) * 0.8), line = 2.9 + 1.3 * A.g + 0.5 * B.g;
    vec4 rag = noise4(w, 1.7); // the distance to the water comes in steps of its raster, so what the waves left lies in scraps and not along a line
    float weed = (1.0 - smoothstep(0.10, 0.80, abs(m.w - line + (rag.g - 0.5) * 1.4))) * smoothstep(0.52, 0.66, rag.r * 0.7 + F.r * 0.3);
    c *= 1.0 + 0.10 * (B.r - 0.5) + 0.07 * mid * (B.b - 0.5) + 0.10 * fine * (F.a - 0.5);
    c = mix(c, c * vec3(0.62, 0.60, 0.58), wet);
    c = mix(c, vec3(0.13, 0.12, 0.06), weed * 0.55 * mid);
    float foot = mid > 0.0 ? 1.0 - smoothstep(-0.03, 0.03, prints(w, 2.6, 0.45)) : 0.0;
    c *= 1.0 - 0.20 * foot * (1.0 - wet) * (1.0 - smoothstep(0.03, 0.12, px));
  } else if (k == 3 || k == 6) { // weeds and moss in the cracks and along the edges
    float gap = k == 6 ? 1.0 - smoothstep(0.02, 0.16, m.x + (B.b - 0.5) * 0.12) : (1.0 - smoothstep(0.05, 0.45, min(m.x, m.w) + (B.b - 0.5) * 0.5));
    c = mix(c, uPal[14] * 0.8, gap * smoothstep(0.50, 0.64, B.g) * (k == 6 ? 0.5 : 0.8) * mid * (0.35 + 0.65 * uGreen));
    if (k == 3) c *= 1.0 - 0.17 * (1.0 - smoothstep(0.05, 0.75, max(0.0, o.x - m.x) + (B.r - 0.5) * 0.5)) * (0.6 + 0.8 * B.g); // it falls toward the middle, where the water runs to the drain
  } else if (roadway(k)) {
    c *= 1.0 - 0.16 * (1.0 - smoothstep(0.1, 0.7, m.x));
    if (uGreen < 0.5 && k < 3) { // from December to March the salt dries on it: gray, not blue, whitish along the curb and between the wheels
      float d = max(0.0, o.x - m.x) + (B.r - 0.5) * 0.4, wheels = smoothstep(0.50, 0.15, min(abs(d - 0.85), abs(d - 2.55))), salt = (1.0 - 2.0 * uGreen) * (1.0 - uWet);
      c = mix(c, vec3(dot(c, vec3(0.4, 0.4, 0.2))) * vec3(1.06, 1.04, 1.0), 0.85 * (1.0 - 2.0 * uGreen));
      c = mix(c, vec3(0.40, 0.395, 0.385), salt * (0.16 + 0.24 * smoothstep(0.40, 0.68, B.g * 0.6 + 0.4 * A.b) + 0.20 * (1.0 - smoothstep(0.2, 1.6, m.x))) * (1.0 - 0.55 * wheels));
    }
  }
  // Fallen leaves: under crowns, and blown along the curb.
  if (uFallen > 0.0 && k != 10 && m.y > 0.0) {
    float hard = uFallen > 0.35 ? 1.0 : 0.25, lie = m.y * (soft(k) ? 1.0 : hard * (roadway(k) ? 0.75 * (1.0 - smoothstep(0.4, 1.6, m.x)) + 0.04 : 0.34 + 0.35 * (1.0 - smoothstep(0.0, 0.4, m.x))));
    lie *= uFallen * (0.45 + 1.1 * B.g);
    if (lie > 0.004) {
      vec4 a = strewn(w, 0.15, lie, 0.34, 0.55, px), b = strewn(w * TURN + 3.1, 0.12, lie * 0.8, 0.36, 0.6, px);
      float t = mix(b.y, a.y, step(0.5, a.x)), on = max(a.x, b.x), rib = a.x > 0.5 ? abs(a.z) : abs(b.z);
      vec3 col = mix(t < 0.45 ? vec3(0.58, 0.34, 0.05) : t < 0.7 ? vec3(0.50, 0.17, 0.04) : t < 0.82 ? vec3(0.42, 0.07, 0.03) : vec3(0.24, 0.13, 0.06), vec3(0.19, 0.115, 0.06), 1.0 - smoothstep(0.25, 0.8, uFallen));
      c = mix(c, col * (0.75 + 0.5 * t) * (1.0 - 0.25 * smoothstep(0.10, 0.0, rib) * fine), mix(min(lie * 0.75, 0.7), on * 0.95, mid));
    }
  }
}
/** How much snow is left on a surface (0 to 1, more where it is deep), and in y how dirty it is. The city plows its streets and most people shovel their walk. */
vec2 snowOn(int k, vec2 w, vec4 m, vec4 o, vec3 A, vec4 B, float hold) {
  float s = uSnow, d = max(0.0, o.x - m.x), wob = (B.r - 0.5) * 0.5 + (B.b - 0.5) * 0.25, hard = smoothstep(0.16, 0.62, s), fresh = uFall * 0.62 * smoothstep(0.0, 0.3, s);
  // Thin snow goes first in the sun and stays behind houses.
  if (soft(k) || k == 16 || k == 17 || k == 20 || k == 21 || k == 22 || k == 34 || k == 39) {
    float a = s * 1.75 + 0.30 * (o.w - 0.35) * (1.0 - s) - 0.20 * m.y * (1.0 - s) + 0.08;
    if (k == 16) a *= mix(smoothstep(0.7, 2.4, m.w + wob), 1.0, uIce); // waves lick it off, until the shore is frozen
    return vec2(a, 0.0);
  }
  if (roadway(k)) {
    float main = k == 2 ? 1.0 : smoothstep(5.6, 7.0, o.x);
    float in_ = d + wob * 0.22, ruts = smoothstep(0.34, 0.12, min(abs(in_ - 0.80), abs(in_ - 2.50) + 0.06 + 0.5 * main)) * (0.80 + 0.40 * (B.g - 0.3)), a = mix(mix(0.50, 0.06, ruts), 0.02 + 0.30 * smoothstep(0.62, 0.80, B.r), main);
    a = mix(mix(0.94, mix(0.80, 0.34, main), smoothstep(0.5, 1.2, m.x)), a, smoothstep(1.5, 2.5 - 0.4 * main, m.x + wob));
    return vec2(max(a * hard, fresh * (1.0 - 0.26 * ruts)), 0.62 - 0.30 * uFall + 0.45 * ruts);
  }
  if (drive(k)) {
    float ruts = k == 3 ? smoothstep(0.42, 0.14, abs(d + wob * 0.35 - 0.78)) : 0.85 * smoothstep(0.40, 0.56, A.g * 0.5 + 0.5 * A.b) * smoothstep(0.8, 1.8, m.x);
    return vec2(max(mix(0.92, 0.12, ruts) * hard, fresh), 0.26);
  }
  if (k == 6) {
    float lot = h21(floor(w / 7.7 + 0.3) + 21.0), a;
    if (lot < 0.60) a = mix(0.95, 0.10 + 0.26 * smoothstep(0.55, 0.75, B.g), smoothstep(0.03, 0.17, m.x + wob * 0.3)); // salted
    else if (lot < 0.84) a = mix(0.10, 0.96, smoothstep(0.30, 0.44, d + wob * 0.25)); // one shovel wide
    else a = 0.86 - 0.30 * smoothstep(0.55, 0.15, d + wob * 0.3) * smoothstep(0.38, 0.62, B.b); // trodden
    return vec2(max(a * hard, fresh), lot < 0.84 ? 0.05 : 0.16);
  }
  if (k == 8 || k == 9) return vec2(max(mix(0.97, 0.38 + 0.36 * B.g, smoothstep(0.18, 0.52, m.x + wob * 0.3)) * hard, fresh), 0.12);
  if (k == 7 || k == 25 || k == 33 || k == 37 || k == 43 || k == 10 || k == 18) return vec2(max(mix(0.20, 0.92, max(smoothstep(0.50, 0.62, A.g * 0.6 + A.b * 0.4), 1.0 - smoothstep(0.2, 0.7, m.x + wob))) * hard, fresh), 0.08);
  return vec2(s * hold * 1.3, 0.0);
}
/** The slope of a snow field: drifts, dents and the edges of footprints. */
vec3 drifts(vec2 w, vec4 B, float mid) {
  const float e = 0.30;
  vec4 X = noise4(w + vec2(e, 0.0), 33.0) - B, Z = noise4(w + vec2(0.0, e), 33.0) - B;
  const vec4 h = vec4(0.30, 0.13, 0.045, 0.0);
  return vec3(-dot(X, h), 0.0, -dot(Z, h)) / e * (0.55 + 0.45 * mid);
}
/** White, or what the street makes of it, on a surface facing \`n\`. \`bump\` gets the slope for the light. */
vec3 groundSnow(vec3 c, int k, vec3 n, vec2 w, float px, vec4 m, vec4 o, vec3 A, vec4 B, vec4 F, float hold, inout vec3 bump) {
  if (gDry > 0.2) return c;
  float up = smoothstep(0.45, 0.85, n.y);
  c *= 1.0 - uWet * (0.12 + 0.26 * up);
  if (uSnow <= 0.0) return c;
  bool deep = soft(k) || k == 16 || k == 17 || k == 21 || k == 22 || k == 34;
  float mid = 1.0 - smoothstep(0.06, 0.4, px), fine = 1.0 - smoothstep(0.008, 0.035, px), much = smoothstep(0.0, 0.4, uSnow);
  vec2 q = snowOn(k, w, m, o, A, B, hold);
  if (!deep) c *= mix(1.0, roadway(k) ? 0.80 : 0.88, much * (1.0 - uFall * 0.5)); // damp
  float gale = length(uWind);
  if (!deep && gale > 4.0 && uSnow > 0.3 && uWet < 0.5) { // dry snow snakes over the street with the wind
    vec2 d = uWind / gale, s = vec2(dot(w, d), dot(w, vec2(-d.y, d.x))); s.y += 0.8 * sin(s.x * 0.21 + uTime * 0.7);
    float v = noise4(vec2(s.x * 0.16 - uTime * gale * 0.13, s.y), 14.0).b * 0.6 + noise4(vec2(s.x * 0.10 - uTime * gale * 0.09, s.y * 1.3 + 5.0), 25.0).b * 0.4;
    c = mix(c, SNOW * 0.94, smoothstep(0.52, 0.76, v) * smoothstep(4.0, 9.0, gale) * (0.35 + 0.45 * uFall));
  }
  if (roadway(k)) c = mix(c, vec3(0.40, 0.41, 0.43), 0.30 * much * (1.0 - uFall) * smoothstep(0.40, 0.66, B.g * 0.6 + A.b * 0.4)); // salt
  if (k == 8) c = mix(c, vec3(dot(c, vec3(0.4))) * vec3(1.0, 0.93, 0.82), 0.6 * much);
  float grain = deep ? (B.b - 0.5) * 0.50 + (B.a - 0.5) * 0.30 + ((F.b - 0.5) * 0.55 + (F.a - 0.5) * 0.55) * fine + (A.b - 0.5) * 0.45 : (B.b - 0.5) * 0.34 + (B.a - 0.5) * 0.16 * mid + (roadway(k) ? ((F.g - 0.5) * 0.14 + (F.a - 0.5) * 0.14) * mid : 0.0);
  float edge_ = roadway(k) ? 0.16 - 0.05 * mid : 0.16; // slush breaks in clumps, one sees it at one's feet
  float on = up * smoothstep(0.50 - edge_, 0.50 + edge_, q.x + grain * smoothstep(1.35, 0.85, q.x));
  if (on <= 0.0) return c;
  vec3 snow = mix(SNOW, vec3(0.40, 0.39, 0.39), q.y * (0.55 + 0.9 * B.g) * (1.0 - 0.5 * uFall));
  if (deep) {
    snow *= 0.985 + 0.05 * (B.r - 0.5) - 0.06 * m.z;
    bump += drifts(w, B, mid) * on * smoothstep(0.3, 0.7, uSnow);
    if (mid > 0.0 && k != 16 && o.x > 2.2) { // people and dogs have been here
      float p = min(prints(w + 40.0, 3.4, 0.30 * smoothstep(0.42, 0.60, A.g)), prints(w * TURN + 90.0, 4.6, 0.26 * smoothstep(0.45, 0.62, A.r)));
      snow *= 1.0 - (0.20 * smoothstep(0.015, -0.02, p) - 0.05 * smoothstep(0.05, 0.02, abs(p - 0.03))) * mid * (1.0 - uFall * 0.6);
    }
    if (fine > 0.0) { vec2 i = floor(w * 130.0); vec3 g = normalize(vec3(h21(i) - 0.5, 0.32, h21(i + 17.0) - 0.5)); snow += uSunCol * 0.5 * fine * step(0.9972, dot(g, normalize(uSunDir + normalize(cameraPosition - vWP)))); }
  } else if (k == 6 && q.y > 0.1 && mid > 0.0) snow *= 1.0 - 0.16 * smoothstep(0.02, -0.02, min(prints(w, 0.9, 0.8), prints(w.yx, 0.9, 0.8))) * mid;
  return mix(c, snow, on);
}
`;

/** The blanket of snow (see build/drift.ts): height of the snow, and of the banks at the curb. */
export const DRIFT_V = /* glsl */ `
attribute vec4 sn;
uniform float uDeep;
varying vec2 vSide;
varying float vBank;`;
export const DRIFT_LIFT = /* glsl */ `
{ vec2 g = transformed.xz + modelMatrix[3].xz; float r = 0.80 + 0.20 * sin(g.x * 0.61 + sin(g.y * 0.37) * 1.7) * sin(g.y * 0.53 + sin(g.x * 0.29) * 1.3);
  transformed.y += uDeep * r * sn.x + sn.y * ${BANK.toFixed(2)} * smoothstep(0.02, 0.09, uDeep) * (0.65 + 3.0 * uDeep);
  vSide = vec2(step(0.5, sn.z * 255.0) * step(sn.z * 255.0, 1.5), sn.x); vBank = step(1.5, sn.z * 255.0); }`;

/** Snow seen from afar: an average for each kind of ground. */
export const FAR_SNOW = /* glsl */ `
uniform float uFall;
vec3 farSnow(vec3 c, int k, vec2 w) {
  c *= 1.0 - uWet * 0.38;
  bool road = k == 1 || k == 2 || k >= 30 && k <= 32, walk = k >= 3 && k <= 7 || k == 25;
  float hard = smoothstep(0.16, 0.62, uSnow), s, a = 0.97;
  if (road || walk) { a = road ? 0.34 : 0.55; s = max(a * hard, uFall * 0.62 * smoothstep(0.0, 0.3, uSnow)); if (road) c *= mix(1.0, 0.85, hard); }
  else s = a * smoothstep(0.34, 0.66, uSnow * 1.75 + 0.02 + (vnoise(w * 0.05) - 0.5) * 0.5 * (1.0 - uSnow));
  return mix(c, vec3(0.94, 0.97, 1.015) * (road ? 0.76 : 1.0), s);
}
`;
