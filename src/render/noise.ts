import * as THREE from 'three';

/** Four sizes of smooth noise in one picture that repeats: 8 bumps across in red, 16 in green, 40 in blue, 128 in alpha. One look-up gives what
 *  a shader would otherwise work out from sixteen hashes, and far away it fades to an even tone by itself instead of flickering. */
const N = 256, BUMPS = [8, 16, 40, 128];
export const NOISE = { uNoise: { value: null as THREE.DataTexture | null } };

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
}

export const NOISE_GLSL = /* glsl */ `
uniform sampler2D uNoise;
/** \`tile\` metres until it repeats: bumps of an eighth, a sixteenth, a fortieth and a 128th of that. */
vec4 noise4(vec2 w, float tile) { return texture(uNoise, w / tile); }
`;
