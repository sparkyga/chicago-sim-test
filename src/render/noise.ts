import * as THREE from 'three';

/** Four sizes of smooth noise in one picture that repeats: 8 bumps across in red, 16 in green, 40 in blue, 128 in alpha. One look-up gives what
 *  a shader would otherwise work out from sixteen hashes, and far away it fades to an even tone by itself instead of flickering. */
const N = 256, BUMPS = [8, 16, 40, 128];
export const NOISE = { uNoise: { value: null as THREE.DataTexture | null }, uLeafage: { value: null as THREE.DataTexture | null } };

export function noise() {
  if (NOISE.uNoise.value) return;
  const d = new Uint8Array(N * N * 4);
  let s = 20261;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, soft = (t: number) => t * t * (3 - 2 * t);
  BUMPS.forEach((m, c) => {
    const g = Float32Array.from({ length: m * m }, rnd);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i / N) * m, v = (j / N) * m, a = Math.floor(u), b = Math.floor(v), p = soft(u - a), q = soft(v - b), A = (a + 1) % m, B = (b + 1) % m;
      d[(j * N + i) * 4 + c] = 255 * ((g[b * m + a] * (1 - p) + g[b * m + A] * p) * (1 - q) + (g[B * m + a] * (1 - p) + g[B * m + A] * p) * q);
    }
  });
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  NOISE.uNoise.value = t;
  const f = new THREE.DataTexture(leafage(rnd), N, N, THREE.RGBAFormat);
  f.wrapS = f.wrapT = THREE.RepeatWrapping; f.magFilter = THREE.LinearFilter; f.minFilter = THREE.LinearMipmapLinearFilter; f.generateMipmaps = true; f.anisotropy = 4; f.needsUpdate = true;
  NOISE.uLeafage.value = f;
}

/** A thousand leaves strewn over a tile that repeats, the upper ones lighter: shade, where there is a leaf at all, and how it is tilted. */
function leafage(rnd: () => number) {
  const d = new Uint8Array(N * N * 4).fill(0), M = 1000, L = 11.5;
  for (let i = 0; i < N * N; i++) { d[i * 4] = 70; d[i * 4 + 2] = d[i * 4 + 3] = 128; }
  for (let k = 0; k < M; k++) {
    const x = rnd() * N, y = rnd() * N, a = rnd() * 6.2832, c = Math.cos(a), s = Math.sin(a), l = L * (0.75 + 0.5 * rnd()), w = l * 0.46, R = Math.ceil(l), tone = 0.42 + 0.50 * (k / M) ** 1.5 + 0.10 * rnd(), tx = (rnd() - 0.5) * 190, ty = (rnd() - 0.5) * 190;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const u = (i * c + j * s) / l, v = (-i * s + j * c) / w, e = Math.abs(v) - (1 - u * u) * (1 - 0.25 * u); if (e > 0) continue;
      const o = ((((Math.floor(y) + j) % N + N) % N) * N + ((Math.floor(x) + i) % N + N) % N) * 4, side = v < 0 ? -1 : 1;
      d[o] = 255 * Math.min(1, tone * (Math.abs(v) < 0.10 ? 0.80 : e > -0.16 ? 0.88 : 1 + 0.07 * side)); d[o + 1] = 255; d[o + 2] = 128 + tx - s * side * 26; d[o + 3] = 128 + ty + c * side * 26;
    }
  }
  return d;
}

export const NOISE_GLSL = /* glsl */ `
uniform sampler2D uNoise;
/** \`tile\` metres until it repeats: bumps of an eighth, a sixteenth, a fortieth and a 128th of that. */
vec4 noise4(vec2 w, float tile) { return texture(uNoise, w / tile); }
`;

/** Clusters of leaves out of the noise picture, laid on from three sides so that nothing runs into streaks. `lean`: which way they tilt. */
export const LEAF_GLSL = /* glsl */ `vec4 foliage2(vec3 p, vec3 n, out vec3 lean) {
  vec3 k = n * n; k *= k; k /= k.x + k.y + k.z + 1e-4;
  vec4 a = noise4(p.zy + 1.7, 9.0) * k.x + noise4(p.xz, 9.0) * k.y + noise4(p.xy + 4.1, 9.0) * k.z;
  lean = vec3(a.b - a.g, 0.7 * (a.b - 0.45), a.g - a.a); return a;
}
float foliage(vec3 p) { vec3 l; return dot(foliage2(p, vWN, l), vec4(0.15, 0.30, 0.40, 0.15)); }
uniform sampler2D uLeafage;
/** Single leaves, laid on from the side the surface looks at most. \`tile\` metres until they repeat: a leaf is a tenth of that. */
vec4 leafage(vec3 p, vec3 n, float tile, out vec3 lean) {
  vec3 k = abs(n), q = p / tile, dx = dFdx(q), dy = dFdy(q); vec4 a;
  if (k.y > max(k.x, k.z)) { a = textureGrad(uLeafage, q.xz, dx.xz, dy.xz); lean = vec3(a.b - 0.5, 0.0, a.a - 0.5); }
  else if (k.x > k.z) { a = textureGrad(uLeafage, q.zy + 0.31, dx.zy, dy.zy); lean = vec3(0.0, a.a - 0.5, a.b - 0.5); }
  else { a = textureGrad(uLeafage, q.xy + 0.57, dx.xy, dy.xy); lean = vec3(a.b - 0.5, a.a - 0.5, 0.0); }
  return a;
}`;
