import * as THREE from 'three';
import { lambert } from '../../render/materials';
import type { Flesh } from './flesh';

/** Four numbers for each light: place on the plan in metres, and strength. */
export const GLOW = { uCand: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0.1, 0, 0)) }, /** What is left of the lamp in the street, 0 to 1. */ uDim: { value: 1 }, /** The moon, or the lamp, from behind: so that nobody is a black hole when the candles are out. */ uCold: { value: 0 } };

/** Candlelight: from the few places where candles stand together, falling off quickly, soft around the edges of what it lights. For everything small in the scene. */
export const CANDLES = /* glsl */ `
uniform vec4 uCand[5]; uniform float uDim, uCold;
const vec3 WARM = vec3(1.0, 0.56, 0.24);
vec3 candle(vec4 l, vec3 p, vec3 n, float wrap, float r) { vec3 d = l.xyz - p; float q = dot(d, d); return WARM * l.w / (q + r) * max(0.0, (dot(n, d) / sqrt(q + 1e-6) + wrap) / (1.0 + wrap)); }
vec3 candles(vec3 p, vec3 n, float wrap) { vec3 s = vec3(0.0); for (int i = 0; i < 5; i++) if (uCand[i].w > 0.0) s += candle(uCand[i], p, n, wrap, 0.022); return s; }
`;

const HEAD = /* glsl */ `
attribute vec3 hang; attribute vec4 pcol;
uniform highp sampler2D uTable;
varying vec4 vCol; varying vec3 vRest; varying vec3 vAt; varying vec4 vOwn;
vec3 pv, nv; vec4 own;
void stand() {
  ivec2 a = ivec2(int(mod(hang.x + 0.5, 128.0)) * 4, int((hang.x + 0.5) / 128.0)), b = ivec2(int(mod(hang.y + 0.5, 128.0)) * 4, int((hang.y + 0.5) / 128.0)); float w = hang.z;
  vec4 x = texelFetch(uTable, a, 0), y = texelFetch(uTable, a + ivec2(1, 0), 0), z = texelFetch(uTable, a + ivec2(2, 0), 0);
  own = texelFetch(uTable, a + ivec2(3, 0), 0);
  if (w > 0.0) { x = mix(x, texelFetch(uTable, b, 0), w); y = mix(y, texelFetch(uTable, b + ivec2(1, 0), 0), w); z = mix(z, texelFetch(uTable, b + ivec2(2, 0), 0), w); }
  vec4 h = vec4(position, 1.0);
  pv = vec3(dot(x, h), dot(y, h), dot(z, h)); vec3 q = vec3(dot(x.xyz, normal), dot(y.xyz, normal), dot(z.xyz, normal)); nv = q / max(length(q), 1e-9);
}`;

/** Fur, paper, metal, wax and skin by candlelight. */
export function skinMaterial(table: THREE.DataTexture) {
  return lambert({
    name: 'wedding', uniforms: { uTable: { value: table }, ...GLOW }, vHead: HEAD, vNormal: 'stand();\nvec3 objectNormal = nv;', vBegin: 'transformed = pv; vCol = pcol; vRest = position; vAt = pv; vOwn = own;',
    fHead: `varying vec4 vCol; varying vec3 vRest; varying vec3 vAt; varying vec4 vOwn;\n${CANDLES}`,
    color: /* glsl */ `int k = int(vCol.a * 255.0 + 0.5); vec3 c = pow(vCol.rgb, vec3(2.2)); float graze = 1.0 - abs(dot(n, V)), px = length(fwidth(vRest)), near = 1.0 - smoothstep(0.05, 0.3, px), wrap = 0.25, shine = 0.0, rim = 0.0, sharp = 24.0; vec3 thin = vec3(0.0);
      if (k == 0) { // fur: short strokes that run down the body, and a soft edge that catches light from behind
        float s = vnoise3(vRest * vec3(9.0, 2.6, 9.0)) - 0.5, t = vnoise3(vRest * vec3(21.0, 6.0, 21.0) + 7.0) - 0.5;
        c *= 1.0 + 0.32 * (vnoise3(vRest * 0.9) - 0.5) + near * (0.55 * s + 0.4 * t); n = normalize(n + near * 0.35 * (s + t) * vec3(0.6, 0.3, 0.6)); wrap = 0.42; rim = 1.0;
      } else if (k == 1) { float s = sin(vRest.y * 26.0) * sin((vRest.x + vRest.z) * 26.0); c *= 1.0 + 0.10 * s * near; wrap = 0.3; rim = 0.25; }
      else if (k == 2) { shine = 1.6; sharp = 60.0; } // eyes and noses
      else if (k == 3) { wrap = 0.5; rim = 0.45; thin = c * vec3(1.0, 0.30, 0.18) * 0.55; } // light comes through ears
      else if (k == 4) { shine = 1.0; sharp = 18.0; c *= 0.75; }
      else if (k == 5) { wrap = 0.7; thin = c * vec3(1.0, 0.6, 0.3) * 0.7; }
      else if (k == 6) { float s = vnoise3(vRest * 3.1), d = smoothstep(0.30, 0.22, length(fract(vRest.zy * vec2(1.1, 1.1) + vec2(step(1.0, mod(vRest.y * 1.1, 2.0)) * 0.5, 0.0)) - 0.5)); c *= 0.94 + 0.10 * s - 0.09 * d * near; wrap = 0.6; thin = c * vec3(1.0, 0.72, 0.5) * 0.38; rim = 0.2; } // a napkin with pressed dots
      else if (k == 7) { rim = 1.5; c *= 0.6; }
      else if (k == 8) shine = 0.35;
      vec3 lit = c * candles(vAt, n, wrap); if (vOwn.w > 0.0) lit += c * candle(vOwn, vAt, n, wrap, 0.0035);
      for (int i = 0; i < 6; i++) { vec4 L = i < 5 ? uCand[i] : vOwn; if (L.w <= 0.0) continue; vec3 d = L.xyz - vAt; float q = dot(d, d) + (i < 5 ? 0.022 : 0.0035); d = normalize(d);
        if (shine > 0.0) lit += WARM * min(L.w / q, 2.2) * shine * pow(max(dot(reflect(-V, n), d), 0.0), sharp) * (k == 4 ? c * 3.0 : vec3(1.0));
        if (rim > 0.0) lit += (c * 0.8 + 0.05) * WARM * min(L.w / q, 3.0) * rim * pow(graze, 2.5) * max(0.0, 0.45 - 0.75 * dot(d, V)) * 1.5;
        lit += thin * WARM * min(L.w / q, 3.0) * max(0.0, 0.15 - dot(n, d) * 0.85);
      }
      if (k == 9) lit = c; // a wick, or an ember
      glow += lit + (c * 0.8 + 0.02) * vec3(0.55, 0.68, 1.0) * uCold * (0.12 + 0.88 * pow(graze, 2.0)) * (0.35 + 0.65 * max(n.y, 0.0));
      if (k == 2) glow += vec3(0.8, 0.9, 1.0) * (uCold * 0.8 + 0.04) * pow(max(dot(reflect(-V, n), normalize(vec3(0.3, 0.8, 0.45))), 0.0), 40.0);
      diffuseColor.rgb = c * uDim;`,
  });
}

/** Everybody and everything small in one mesh. A row of the table is a bone: three rows of a matrix, and the flame that is closest to whoever it belongs to. */
export class Skin {
  readonly table: Float32Array; readonly tex: THREE.DataTexture; readonly mesh: THREE.Mesh;
  constructor(S: Flesh, bones: number) {
    const rows = Math.ceil(bones / 128); this.table = new Float32Array(rows * 128 * 16);
    this.tex = new THREE.DataTexture(this.table, 512, rows, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.generateMipmaps = false; this.tex.needsUpdate = true;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(S.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(S.nrm), 3)); g.setAttribute('pcol', new THREE.BufferAttribute(new Uint8Array(S.col), 4, true)); g.setAttribute('hang', new THREE.BufferAttribute(new Float32Array(S.hang), 3)); g.setIndex(new THREE.BufferAttribute(S.v > 65535 ? new Uint32Array(S.idx) : new Uint16Array(S.idx), 1));
    const m = skinMaterial(this.tex); m.userData.own = true; this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.name = 'wedding';
  }
  /** A stiff thing: turned by `r`, `k` metres to the centimetre, its origin at (x, y, z), lit by a flame of its own if there is one. */
  thing(i: number, r: number[], x: number, y: number, z: number, k = 0.01, own?: number[]) {
    const T = this.table, o = i * 16; for (let e = 0; e < 3; e++) { T[o + e * 4] = r[e * 3] * k; T[o + e * 4 + 1] = r[e * 3 + 1] * k; T[o + e * 4 + 2] = r[e * 3 + 2] * k; }
    T[o + 3] = x; T[o + 7] = y; T[o + 11] = z; T[o + 12] = own?.[0] ?? 0; T[o + 13] = own?.[1] ?? 0; T[o + 14] = own?.[2] ?? 0; T[o + 15] = own?.[3] ?? 0;
  }
  gone(i: number) { this.table.fill(0, i * 16, i * 16 + 16); }
  flush() { this.tex.needsUpdate = true; }
}
