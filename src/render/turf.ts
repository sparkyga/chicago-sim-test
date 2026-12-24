import * as THREE from 'three';
import { COVER, EDGE, WALL } from '../world/build/cover';

/** The cover maps of all loaded chunks (see build/cover.ts) in one texture, found through a table with one texel per chunk. */
export const TURF = { uCover: { value: null as THREE.DataArrayTexture | null }, uLayer: { value: null as THREE.DataTexture | null } };

const PAGE = COVER * COVER * 4;
export class Covers {
  private table: Uint8Array;
  private at = new Map<number, number>();
  private free: number[] = [];
  private data!: Uint8Array;
  private room = 0;
  constructor(nx: number, nz: number) {
    this.table = new Uint8Array(nx * nz);
    const t = new THREE.DataTexture(this.table as Uint8Array<ArrayBuffer>, nx, nz, THREE.RedFormat); t.unpackAlignment = 1; t.needsUpdate = true;
    TURF.uLayer.value = t;
    this.grow(24);
  }
  private grow(room: number) {
    const d = new Uint8Array(room * PAGE); if (this.data) d.set(this.data);
    for (let i = room - 1; i >= this.room; i--) this.free.push(i);
    this.data = d; this.room = room; TURF.uCover.value?.dispose();
    const t = new THREE.DataArrayTexture(d as Uint8Array<ArrayBuffer>, COVER, COVER, room); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    for (const l of this.at.values()) t.addLayerUpdate(l);
    TURF.uCover.value = t;
  }
  add(k: number, d: Uint8Array) {
    if (!this.free.length) this.grow(Math.min(250, this.room + 20));
    const l = this.free.pop(), t = TURF.uCover.value!; if (l === undefined) return;
    this.data.set(d, l * PAGE); this.at.set(k, l);
    t.addLayerUpdate(l); t.needsUpdate = true; // only this page goes to the graphics card
    this.table[k] = l + 1; TURF.uLayer.value!.needsUpdate = true;
  }
  remove(k: number) { const l = this.at.get(k); if (l === undefined) return; this.at.delete(k); this.free.push(l); this.table[k] = 0; TURF.uLayer.value!.needsUpdate = true; }
}

/** What grows and lies on the ground. `m`: metres to the next surface, crown overhead, nearness of a trunk, metres to a wall or to water. */
export const TURF_GLSL = /* glsl */ `
uniform mediump sampler2DArray uCover;
uniform sampler2D uLayer;
uniform float uFallen, uBloom, uFall;
vec4 coverAt(vec2 w) {
  vec2 g = (w - uGrid.xy) / uGrid.z;
  if (g.x < 0.0 || g.y < 0.0 || g.x >= uGrid.w || g.y >= uGrid.w) return vec4(4.0, 0.0, 0.0, ${WALL.toFixed(1)});
  float l = texelFetch(uLayer, ivec2(g), 0).r * 255.0;
  if (l < 0.5) return vec4(4.0, 0.0, 0.0, ${WALL.toFixed(1)});
  return texture(uCover, vec3(fract(g), l - 1.0 + 0.01)) * vec4(${EDGE.toFixed(1)}, 1.0, 1.0, ${WALL.toFixed(1)});
}
const vec3 SOIL = vec3(0.150, 0.098, 0.056);
bool roadway(int k) { return k == 1 || k == 2 || k == 30 || k == 31 || k == 32; }
bool soft(int k) { return k >= 11 && k <= 15 || k == 19 || k == 24; }
bool drive(int k) { return k == 3 || k == 4 || k == 5 || k == 38; }
/** Small round things strewn over the ground, one to a cell: x how much of this spot they cover, y a number of their own. */
vec2 strewn(vec2 w, float cell, float share, float size, float px) {
  vec2 q = w / cell, i = floor(q), f = fract(q) - 0.5;
  float r = h21(i + 3.0);
  vec2 o = (vec2(h21(i + 11.0), h21(i + 23.0)) - 0.5) * 0.6;
  float a = r * 40.0; vec2 d = f - o; d = vec2(d.x * cos(a) - d.y * sin(a), (d.x * sin(a) + d.y * cos(a)) * 1.7);
  return vec2(step(r, share) * (1.0 - smoothstep(size - px / cell, size + px / cell, length(d))), h21(i + 41.0));
}
void turf(inout vec3 c, int k, vec2 w, float px, vec4 m) {
  float fine = 1.0 - smoothstep(0.012, 0.06, px), mid = 1.0 - smoothstep(0.1, 0.5, px), n = vnoise(w * 2.7), big = vnoise(w * 0.045 + 5.0);
  if (soft(k)) {
    // No lawn is one colour: drier and lusher patches, darker in the shade of a crown, bare where feet and roots leave nothing.
    vec3 dry = c * vec3(1.16, 1.02, 0.74), lush = c * vec3(0.80, 0.95, 0.76);
    c = mix(c, dry, smoothstep(0.55, 0.85, big * 0.6 + 0.4 * vnoise(w * 0.4)) * 0.7);
    c = mix(c, lush, smoothstep(0.55, 0.80, vnoise(w * 0.13 + 30.0)) * 0.6);
    c = mix(c, lush * 0.92, m.y * 0.55);
    c *= 1.0 + mid * 0.30 * (vnoise(w * 4.7) - 0.5) + fine * 0.42 * (vnoise(w * vec2(26.0, 19.0)) - 0.5);
    if (k == 12) c *= 1.0 + 0.05 * (1.0 - smoothstep(0.4, 1.6, px)) * sign(sin((w.x * 0.93 + w.y * 0.36) * 1.9)) * smoothstep(1.0, 3.0, m.x) * (1.0 - m.y);
    if (k == 13) c = mix(c, c * mix(vec3(0.72, 0.86, 0.70), vec3(1.2, 0.98, 0.62), vnoise(w * 0.8)), 0.6);
    float r = (1.0 - m.z) * 3.0, ring = m.z > 0.0 ? 1.0 - smoothstep(0.35, 0.95, r + (n - 0.5) * 0.7) : 0.0;
    float worn = (1.0 - smoothstep(0.02, 0.42, m.x + (n - 0.5) * 0.5)) * smoothstep(0.35, 0.65, vnoise(w * 0.21 + 9.0)) * (k == 15 ? 0.0 : 0.75);
    float bed = k == 11 ? (1.0 - smoothstep(0.35, 0.60, m.w + (n - 0.5) * 0.25)) * 0.85 : 0.0;
    float bare = max(max(ring * 0.9, worn), bed);
    c = mix(c, SOIL * (0.85 + 0.5 * n + fine * 0.5 * (h21(floor(w * 34.0)) - 0.5)), bare);
    if (uBloom > 0.0 && k != 24) { // clover and dandelions
      float where = smoothstep(0.45, 0.75, vnoise(w * 0.17 + 60.0)) * (1.0 - bare) * uBloom;
      vec2 a = strewn(w, 0.21, 0.42 * where, 0.17, px), b = strewn(w + 7.7, 0.16, 0.35 * where * step(0.5, vnoise(w * 0.09)), 0.16, px);
      c = mix(c, vec3(0.86, 0.66, 0.03), a.x * mid); c = mix(c, vec3(0.78, 0.76, 0.70), b.x * mid);
      c = mix(c, vec3(0.62, 0.55, 0.12), 0.06 * where * (1.0 - mid));
    }
  } else if (k == 16) {
    float wet = 1.0 - smoothstep(0.6, 2.2, m.w + (n - 0.5) * 0.8), line = 2.9 + 1.3 * vnoise(w * 0.16) + 0.5 * n, weed = (1.0 - smoothstep(0.10, 0.34, abs(m.w - line))) * smoothstep(0.35, 0.6, vnoise(w * 5.0));
    c = mix(c, c * vec3(0.62, 0.60, 0.58), wet);
    c = mix(c, vec3(0.13, 0.12, 0.06), weed * 0.7 * mid);
    // Footprints: pairs of dents in wandering lines.
    vec2 q = vec2(w.x + 1.6 * vnoise(w * 0.12), w.y * 1.0) / vec2(2.6, 0.72), i = floor(q), f = fract(q) - 0.5;
    f.x = f.x * 2.6 + (mod(i.y, 2.0) - 0.5) * 0.24; f.y *= 0.72;
    float foot = (1.0 - smoothstep(0.06, 0.11, length(f * vec2(1.0, 0.48)))) * step(0.45, h21(vec2(i.x, floor(i.y / 14.0)))) * (1.0 - wet);
    c *= 1.0 - 0.20 * foot * (1.0 - smoothstep(0.03, 0.12, px));
    c *= 1.0 + 0.10 * (vnoise(w * 0.5) - 0.5) + 0.06 * mid * (vnoise(w * vec2(1.4, 4.0)) - 0.5);
  } else if (k == 3 || k == 6) {
    float gap = k == 6 ? 1.0 - smoothstep(0.02, 0.16, m.x + (n - 0.5) * 0.12) : (1.0 - smoothstep(0.05, 0.45, min(m.x, m.w) + (n - 0.5) * 0.5));
    c = mix(c, vec3(0.13, 0.19, 0.06) * uGrassTint, gap * smoothstep(0.45, 0.62, vnoise(w * 1.1 + 70.0)) * (k == 6 ? 0.5 : 0.8) * mid);
  } else if (roadway(k)) c *= 1.0 - 0.16 * (1.0 - smoothstep(0.1, 0.7, m.x));
  // Fallen leaves: under crowns, and blown along the curb.
  if (uFallen > 0.0 && k != 10) {
    float lie = m.y * (soft(k) ? 1.0 : roadway(k) ? 0.75 * (1.0 - smoothstep(0.4, 1.6, m.x)) + 0.04 : 0.38 + 0.3 * (1.0 - smoothstep(0.0, 0.4, m.x)));
    lie *= uFallen * (0.55 + 0.9 * vnoise(w * 0.6 + 14.0));
    vec2 a = strewn(w, 0.17, lie, 0.36, px), b = strewn(w * mat2(0.8, 0.6, -0.6, 0.8) + 3.1, 0.13, lie * 0.8, 0.38, px);
    float t = mix(b.y, a.y, step(0.5, a.x)), on = max(a.x, b.x);
    vec3 col = mix(t < 0.45 ? vec3(0.58, 0.34, 0.05) : t < 0.7 ? vec3(0.50, 0.17, 0.04) : t < 0.82 ? vec3(0.42, 0.07, 0.03) : vec3(0.24, 0.13, 0.06), vec3(0.20, 0.115, 0.055), 1.0 - smoothstep(0.25, 0.8, uFallen));
    c = mix(c, col * (0.8 + 0.5 * t), mix(min(lie * 0.75, 0.7), on * 0.95, mid));
  }
}
/** Snow as it lies in a city: thick on lawns, plowed to the curb on streets with dark tracks between, shoveled off most walks. */
vec3 groundSnow(vec3 c, int k, vec3 n, vec2 w, float px, vec4 m, float hold) {
  if (gDry > 0.2) return c;
  float up = smoothstep(0.45, 0.85, n.y);
  c *= 1.0 - uWet * (0.12 + 0.26 * up);
  if (uSnow <= 0.0) return c;
  float nz = vnoise(w * 0.22) * 0.5 + vnoise(w * 1.3) * 0.32 + vnoise(w * 5.1) * 0.18, s = uSnow, much = smoothstep(0.0, 0.55, s), a, dirt = 0.0, deep = 0.0;
  if (soft(k) || k == 16 || k == 17 || k == 21 || k == 20 || k == 22 || k == 34 || k == 39) { a = s * 1.45 - 0.35 * m.z - 0.16 * m.y * (1.0 - s) - 0.05; deep = 1.0; }
  else if (roadway(k)) {
    float wob = m.x + (vnoise(w * 0.11) - 0.5) * 0.7, track = min(abs(wob - 3.0), abs(wob - 4.55)), lane = smoothstep(5.0, 6.2, wob);
    a = mix(0.56, 0.10, max(1.0 - smoothstep(0.18, 0.52, track), lane * 0.85));
    a = mix(0.96, a, smoothstep(1.7, 2.5, wob)) * much;
    a = max(a, uFall * 0.62 * much);
    dirt = (0.55 - 0.35 * (1.0 - smoothstep(1.5, 2.4, wob))) * (1.0 - uFall * 0.8);
    c *= 1.0 - 0.28 * much; // wet
  } else if (drive(k)) {
    float track = k == 3 ? 1.0 - smoothstep(0.2, 0.6, min(abs(m.x - 1.25), abs(m.x - 2.7)) + (nz - 0.5) * 0.4) : 0.75 * smoothstep(0.45, 0.6, vnoise(w * vec2(0.09, 0.13) + 80.0));
    a = mix(0.92, 0.26, track) * much; a = max(a, uFall * 0.7 * much); dirt = 0.25 * (1.0 - uFall); c *= 1.0 - 0.2 * much;
  } else if (k == 6) {
    float lazy = smoothstep(0.62, 0.68, vnoise(w * 0.052 + 20.0)), clean = smoothstep(0.10, 0.34, m.x + (nz - 0.5) * 0.35);
    a = mix(0.95, mix(0.20, 0.80, lazy), clean) * much; a = max(a, uFall * 0.72 * much); dirt = 0.10; c *= 1.0 - 0.10 * much;
  } else if (k == 7 || k == 25 || k == 33 || k == 37 || k == 43 || k == 10 || k == 18) { a = mix(0.30, 0.85, smoothstep(0.42, 0.62, vnoise(w * 0.07 + 3.0))) * much; a = max(a, uFall * 0.75 * much); dirt = 0.06; }
  else if (k == 8 || k == 9) { a = mix(0.98, 0.58, smoothstep(0.2, 0.9, m.x)) * much; dirt = 0.14 * smoothstep(0.2, 0.9, m.x); }
  else a = s * hold * 1.3;
  float on = up * smoothstep(0.30, 0.70, a + (nz - 0.5) * 0.95);
  vec3 snow = mix(vec3(0.80, 0.85, 0.92), vec3(0.42, 0.42, 0.43), dirt * (0.6 + 0.8 * vnoise(w * 0.9 + 50.0)));
  // Drifts and dents where it lies deep, and a glitter close by.
  if (deep > 0.0) { float mid = 1.0 - smoothstep(0.1, 0.5, px); snow *= 0.965 + 0.07 * vnoise(w * 0.35 + 8.0) + mid * 0.05 * (vnoise(w * 2.2) - 0.5); snow += uSunCol * 0.22 * step(0.9965, h21(floor(w * 46.0))) * (1.0 - smoothstep(0.006, 0.02, px)); snow *= 1.0 - 0.10 * m.z; }
  return mix(c, snow, on);
}
`;

/** Snow seen from afar: an average for each kind of ground. */
export const FAR_SNOW = /* glsl */ `
uniform float uFall;
vec3 farSnow(vec3 c, int k, vec2 w) {
  c *= 1.0 - uWet * 0.38;
  bool road = k == 1 || k == 2 || k >= 30 && k <= 32, walk = k >= 3 && k <= 7 || k == 25;
  float s = smoothstep(0.0, 0.6, uSnow), a = road ? mix(0.46, 0.85, uFall) : walk ? mix(0.62, 0.9, uFall) : 0.97;
  if (!road && !walk) s = smoothstep(0.15, 0.62, uSnow + 0.25 * (vnoise(w * 0.05) - 0.5));
  return mix(c, vec3(0.80, 0.85, 0.92) * (road ? 0.88 : 1.0), s * a);
}
`;
