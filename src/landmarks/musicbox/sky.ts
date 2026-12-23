import * as THREE from 'three';
import { lambert } from '../../render/materials';
import { HOUSE, IN, STAGE } from './plan';

/** Where the vault begins on both side walls, and its rise. */
const SPRING = 6.4, RISE = 4.55;
export const vault = (x: number) => { const f = Math.max(-1, Math.min(1, (x - (IN.x0 + IN.x1) / 2) / ((IN.x1 - IN.x0) / 2))); return SPRING + RISE * Math.sqrt(1 - f * f); };

/** Painted night over the courtyard: deep blue, small stars that twinkle, slow clouds. `show` is 0 with the house
 *  lights up and 1 during the film. */
export function nightSky(show: { value: number }) {
  const m = lambert({
    name: 'mbsky',
    uniforms: { uShow: show },
    fHead: 'uniform float uShow;',
    color: `vec3 p = vWP;
      float h = clamp((p.y - ${(HOUSE.y + 5.0).toFixed(2)}) / 6.0, 0.0, 1.0), dark = 1.0 - 0.72 * uShow;
      vec3 c = mix(vec3(0.030, 0.058, 0.185), vec3(0.006, 0.013, 0.062), smoothstep(0.0, 0.95, h));
      // Hidden lamps behind the wall tops warm the edge of the sky.
      c += vec3(0.135, 0.060, 0.085) * pow(1.0 - h, 5.0) * dark + vec3(0.02, 0.03, 0.09) * pow(1.0 - h, 2.0) * dark;
      // Clouds: three octaves of the same noise, drifting along the hall.
      vec3 q = p * vec3(0.17, 0.30, 0.17) + vec3(uTime * 0.006, 0.0, uTime * 0.017);
      float k = vnoise3(q) * 0.55 + vnoise3(q * 2.1 + 5.0) * 0.29 + vnoise3(q * 4.3 + 11.0) * 0.16, a = smoothstep(0.52, 0.80, k);
      // Stars sit in a grid of cells; each has its own size, colour and pulse.
      vec3 e = p * 2.1, id = floor(e), f = fract(e) - 0.5;
      float s = h21(id.xz + id.y * 17.3), tw = 0.55 + 0.45 * sin(uTime * (0.6 + 2.4 * h11(s * 91.0)) + s * 240.0), big = step(0.982, s);
      float st = step(0.50, s) * smoothstep(0.10 + 0.06 * big, 0.03, length(f - 0.28 * (vec3(h11(s * 7.1), h11(s * 13.7), h11(s * 29.3)) - 0.5)));
      c += mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.86, 0.62), h11(s * 3.0)) * st * (0.35 + 0.9 * big + 0.45 * tw) * (0.35 + 0.65 * tw) * (1.0 - a) * smoothstep(0.02, 0.22, h) * (1.0 - 0.35 * uShow);
      c = mix(c, vec3(0.115, 0.135, 0.255) * (0.55 + 0.75 * k) * mix(0.55, 1.0, dark) + vec3(0.05, 0.02, 0.03) * (1.0 - h) * dark, a * 0.62);
      glow = c; diffuseColor.rgb = vec3(0.0);`,
    glow: '',
  }, { side: THREE.DoubleSide });
  m.userData.own = true;
  return m;
}

/** The painted surfaces: down behind the side walls, over the vault, and both ends. */
export function skyGeometry() {
  const pos: number[] = [], idx: number[] = [], N = 28, mid = (IN.x0 + IN.x1) / 2, half = (IN.x1 - IN.x0) / 2, z0 = 0.2, z1 = STAGE.wall + 0.55;
  const line: [number, number][] = [[IN.x0, 2.5]];
  for (let i = 0; i <= N; i++) { const t = (i / N) * Math.PI; line.push([mid - Math.cos(t) * half, SPRING + Math.sin(t) * RISE]); }
  line.push([IN.x1, 2.5]);
  line.forEach(([x, y], i) => { pos.push(x, y, z0, x, y, z1); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } });
  // Ends: behind the back wall all the way down, over the stage only above the gable.
  for (const [z, low] of [[z0, 2.5], [z1, 7.9]]) { const c = pos.length / 3; pos.push(mid, Math.max(4, low), z); line.forEach(([x, y]) => pos.push(x, Math.max(low, y), z)); for (let i = 1; i < line.length; i++) idx.push(c, c + i, c + i + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Light from the projector to the screen, seen in the dust of the room. */
export function beam(from: number[], glow: { value: number }) {
  const w = 4.0, y0 = STAGE.low, y1 = STAGE.low + STAGE.high, z = STAGE.screen - 0.05, m = (IN.x0 + IN.x1) / 2, c = [[m - w, y0, z], [m + w, y0, z], [m + w, y1, z], [m - w, y1, z]], pos: number[] = [], t: number[] = [];
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; pos.push(...from, ...a, ...b); t.push(0, 0, 1, 0, 1, 1); }
  const mid = [[m - w * 0.55, y0, z], [m + w * 0.62, y1, z], [m - w * 0.5, y1, z], [m + w * 0.5, y0, z]]; pos.push(...from, ...mid[0], ...mid[1], ...from, ...mid[2], ...mid[3]); t.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('t', new THREE.Float32BufferAttribute(t, 2));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uGlow: glow },
    vertexShader: 'attribute vec2 t; varying vec2 v; void main() { v = t; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uGlow; varying vec2 v; void main() { float s = 0.7 + 0.3 * sin(v.y / max(v.x, 0.02) * 21.0 + 1.0) * sin(v.y / max(v.x, 0.02) * 47.0); float a = uGlow * s * 0.075 * (0.35 + 0.65 * smoothstep(1.0, 0.2, v.x)) * smoothstep(0.0, 0.03, v.x); gl_FragColor = vec4(vec3(0.86, 0.90, 1.0) * a, 1.0); }`, // added straight onto the picture, so no colour conversion
  });
  mat.userData.own = true;
  const q = new THREE.Mesh(g, mat);
  q.renderOrder = 4; q.frustumCulled = false; q.visible = false;
  return q;
}
