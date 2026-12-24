import * as THREE from 'three';
import { lambert, propMaterial } from '../../../render/materials';
import type { Shape } from '../../../world/build/shape';
import { BAY, GLOW, IN, LAMPS, LOBBY, ROWS } from './plan';

const { max, min, sqrt } = Math, FAR = LAMPS[LAMPS.length - 1] + 0.4, MID = [(LOBBY.x0 + LOBBY.x1) / 2, LOBBY.h - 0.3, (LOBBY.z0 + LOBBY.z1) / 2];

/** How much of the lamp light arrives at a point of a surface, 0 to 1: each row of lamps counts as one long lamp that shines down.
 *  A room has the same light everywhere for the shaders, so this is worked out once and stored in the colours of the corners. */
export function lit(x: number, y: number, z: number, nx: number, ny: number, nz: number) {
  if (z < IN.z0 - 0.1) { // the lobby: one lamp in the middle of its ceiling
    const dx = MID[0] - x, dy = MID[1] - y, dz = MID[2] - z, d = sqrt(dx * dx + dy * dy + dz * dz) + 0.01;
    return min(1, 0.6 + 0.1 * max(0, -ny) + (1.35 * max(0, (nx * dx + ny * dy + nz * dz) / d)) / (1.2 + d));
  }
  let s = 0.44 + 0.03 * max(0, -ny);
  const dx = max(-FAR, min(FAR, x)) - x, dy = GLOW - y;
  if (dy > -0.4) for (let k = 0; k < 4; k++) { const dz = ROWS[k] - z, f = nx * dx + ny * dy + nz * dz; if (f > 0) { const d = sqrt(dx * dx + dy * dy + dz * dz) + 0.01; s += (2.0 * f * min(1, 0.3 + max(0, dy) / d)) / (d * (2.4 + d)); } }
  return min(1, s / 0.76);
}
/** Lamp light on everything drawn into a shape. What glows by itself (codes 1 to 13) stays as it is. Stops now and then. */
export function* painted(S: Shape): Generator<void> {
  const P = S.pos.a, N = S.nrm.a, C = S.col.a;
  for (let i = 0; i < S.v; i++) {
    if (i % 5000 === 4999) yield;
    const p = i * 3, c = i * 4, m = C[c + 3];
    if (m === 1 || m === 8 || m === 12 || m === 13) continue;
    const k = lit(P[p], P[p + 1], P[p + 2], N[c] / 127, N[c + 1] / 127, N[c + 2] / 127) ** 0.4545;
    C[c] *= k; C[c + 1] *= k; C[c + 2] *= k;
  }
}

/** Darkness on the floor: under benches, at the foot of curtains, away from the lamps. */
const DARK = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, fog: false });
/** The same for the whole floor, and the lamps mirrored in it: soft streaks that run toward whoever looks. A corner's first number says how much it shines, the second how dark it is. */
const SHINE = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
  vertexShader: `attribute vec2 floor2; varying vec3 vP, vE; varying vec2 vF;
    void main() { vF = floor2; vP = position; vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `varying vec3 vP, vE; varying vec2 vF;
    void main() {
      vec3 V = normalize(vE - vP);
      float a = vF.y, s = 0.0;
      if (vF.x > 0.01 && V.y > 0.0) {
        // The mirrored look passes the height of the lamps at q. The floor is not a mirror: what it sees there is a blot as wide as r along the look and as p across it.
        // A row of lamps counts as one line of light, so there is a sum for it that needs no loop over lamps.
        float y = max(V.y, 0.05), t = ${GLOW.toFixed(2)} / y, p = 0.13 * t, r = p * min(5.0, 1.0 / y), w, e;
        vec2 q = vP.xz - V.xz * t, d = V.xz / max(length(V.xz), 1e-3);
        w = r * r * d.y * d.y + p * p * d.x * d.x; e = sqrt(r * r * d.x * d.x + p * p * d.y * d.y);
        for (int k = 0; k < 4; k++) { float z = q.y - (${ROWS[0].toFixed(2)} + float(k) * ${BAY.toFixed(2)}); s += exp(-z * z / w); }
        s *= p * r / (sqrt(w) * 3.7) * smoothstep(-1.0, 1.0, (13.0 - abs(q.x)) / e) * (0.04 + 0.96 * pow(1.0 - y, 5.0)) * vF.x;
      }
      gl_FragColor = vec4(vec3(1.0, 0.95, 0.84) * min(s * 0.062, 0.075) + vec3(0.015, 0.025, 0.035) * a, a);
      #include <colorspace_fragment>
    }`,
});
export class Shades {
  private pos: number[] = []; private f: number[] = []; private idx: number[] = [];
  /** Corners used so far, to leave parts out later. */
  get n() { return this.idx.length; }
  /** Four corners in order around the edge, each as dark as its number says. */
  quad(p: readonly (readonly [x: number, z: number, a: number])[], y = 0.012, shine = 0) {
    const k = this.pos.length / 3, turn = (p[2][0] - p[0][0]) * (p[3][1] - p[1][1]) - (p[2][1] - p[0][1]) * (p[3][0] - p[1][0]);
    for (const [x, z, a] of p) { this.pos.push(x, y, z); this.f.push(shine, a); }
    this.idx.push(...(turn > 0 ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3]));
    return this;
  }
  /** Something stands on the floor: dark below it, fading out over `r` metres around it. */
  foot(x0: number, z0: number, x1: number, z1: number, r: number, a: number, y?: number) {
    const X = [x0 - r, x0, x1, x1 + r], Z = [z0 - r, z0, z1, z1 + r], at = (i: number, j: number) => [X[i], Z[j], i % 3 && j % 3 ? a : 0] as const;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) this.quad((i === 0) === (j === 0) || (i === 2 && j === 2) ? [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)] : [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), at(i, j)], y); // the cut runs outward from the corners
    return this;
  }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('floor2', new THREE.Float32BufferAttribute(this.f, 2)); g.setIndex(this.idx);
    const m = new THREE.Mesh(g, SHINE); m.renderOrder = 2; return m;
  }
}
/** Soft round spots under people. */
export function spots(n: number) {
  const g = new THREE.BufferGeometry(), pos = [0, 0, 0], col = [0.015, 0.025, 0.035, 0.42], idx: number[] = [], k = 14;
  for (const [r, a] of [[0.55, 0.22], [1, 0]]) for (let i = 0; i < k; i++) { const t = (i / k) * Math.PI * 2; pos.push(Math.cos(t) * r, 0, Math.sin(t) * r); col.push(0.015, 0.025, 0.035, a); }
  for (let i = 0; i < k; i++) { const j = (i + 1) % k; idx.push(0, 1 + j, 1 + i, 1 + i, 1 + j, 1 + k + j, 1 + i, 1 + k + j, 1 + k + i); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
  const m = new THREE.InstancedMesh(g, DARK, n);
  m.renderOrder = 3; m.frustumCulled = false;
  return m;
}

/** For walls and roof as the street sees them: the box of light around the courts is higher than the eaves, and without this the roof would
 *  be lit by the lamps under it and have no snow. */
export const SHELL = propMaterial();
{
  const was = SHELL.onBeforeCompile;
  SHELL.name = 'prop-shell'; SHELL.customProgramCacheKey = () => 'prop-shell';
  SHELL.onBeforeCompile = (q, r) => { was.call(SHELL, q, r); q.fragmentShader = q.fragmentShader.replace('vec4 rm = roomAt(vWP);', 'vec4 rm = roomAt(vWP); if (rm.a < 0.9) rm = vec4(0.0, 0.0, 0.0, 1.0);'); };
}

/** Green netting, and glass blocks seen from inside. Alpha code 0 is a net: cords close up, an even veil from farther away. Code 1 are the blocks:
 *  the only thing in the hall that knows what time it is. */
export const VEIL = lambert({
  name: 'hallveil',
  vHead: 'attribute vec4 pcol;\nvarying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;',
  vBegin: 'vCol = pcol;\nvOP = position;\nvON = normal;',
  fHead: 'varying vec4 vCol;\nvarying vec3 vOP;\nvarying vec3 vON;',
  color: `vec3 c = pow(vCol.rgb, vec3(2.2)), m = normalize(vON);
    vec2 q = vec2(dot(vOP.xz, normalize(vec2(-m.z, m.x) + vec2(1e-5, 0.0))), vOP.y);
    float a = 1.0;
    if (vCol.a < 0.002) {
      vec2 g = q / 0.046, px = max(fwidth(g), vec2(1e-4)), f = 0.5 - abs(fract(g) - 0.5), l = clamp((0.046 - f) / px + 0.5, 0.0, 1.0) * min(vec2(1.0), 0.13 / px);
      a = mix(max(l.x, l.y), 0.21, smoothstep(0.2, 0.55, max(px.x, px.y)));
      if (a < 0.02) discard;
    } else {
      vec2 g = q / vec2(0.2238, 0.23) + vec2(0.0, -0.44), px = max(fwidth(g), vec2(1e-4)), f = abs(fract(g) - 0.5);
      float joint = max(clamp((f.x - 0.455) / px.x + 0.5, 0.0, 1.0), clamp((f.y - 0.455) / px.y + 0.5, 0.0, 1.0)) * (1.0 - smoothstep(0.3, 0.8, max(px.x, px.y))), r = h21(floor(g));
      vec3 day = mix(uSkyLow, uSkyMid, 0.35 + 0.4 * r) * (0.62 + 0.22 * r) * (0.8 + 0.5 * max(f.x, f.y));
      glow = (day * 0.85 + LAMP * uNight * (0.05 + 0.08 * r)) * (1.0 - joint);
      c = mix(c * 0.25, vec3(0.52, 0.50, 0.45), joint);
    }
    diffuseColor = vec4(c, a);`,
}, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
