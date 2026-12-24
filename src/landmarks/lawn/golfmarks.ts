import * as THREE from 'three';
import { M } from '../../game/art';
import { lambert, U } from '../../render/materials';
import type { Shape } from '../../world/build/shape';
import type { V3 } from './kit';

const { min, max, hypot } = Math;

/** A pale line that lies on the ground, with a head at its end. It is laid anew whenever it changes; there is room for `most` points. */
export class Line {
  readonly mesh: THREE.Mesh;
  private pos: Float32Array; private edge: Float32Array;
  constructor(private most = 110, name = 'lawn-line') {
    const n = most + 3, g = new THREE.BufferGeometry(), idx: number[] = [];
    this.pos = new Float32Array(n * 6); this.edge = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { this.edge[i * 4] = -1; this.edge[i * 4 + 2] = 1; if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('edge', new THREE.BufferAttribute(this.edge, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, uniforms: { uNight: U.uNight },
      vertexShader: 'attribute vec2 edge; varying vec2 e; void main() { e = edge; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // Pale with a thin dark edge, so that it shows on green felt, on a white floor and in the snow.
      fragmentShader: `uniform float uNight; varying vec2 e;
        void main() {
          float x = abs(e.x), f = max(fwidth(x), 1e-4), core = clamp((0.66 - x) / f + 0.5, 0.0, 1.0), rim = clamp((1.0 - x) / f, 0.0, 1.0);
          vec3 c = mix(vec3(0.03, 0.07, 0.06), vec3(0.97, 0.96, 0.92) * (1.0 - 0.18 * uNight), core);
          float a = max(core * 0.92, rim * 0.34) * e.y;
          if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 11; this.mesh.visible = false; this.mesh.name = name;
  }

  /** `n` points of [x, z, strength] as `trace` in putt.ts gives them; `at` puts one of them on the ground of the world. `eye` keeps it from getting too thin far away. */
  lay(p: Float32Array, n: number, at: (x: number, z: number, o: V3) => void, eye: { x: number; y: number; z: number }) {
    const { pos, edge } = this;
    let q = 0, W = 0;
    const row = (i: number, x: number, z: number, wide: number, a: number) => {
      const j = min(i + 1, n - 1), k = max(0, min(i, n - 2)), dx = p[j * 3] - p[k * 3], dz = p[j * 3 + 1] - p[k * 3 + 1], l = hypot(dx, dz) || 1;
      at(x, z, C); W = max(0.011, 0.0042 * hypot(C[0] - eye.x, C[1] - eye.y, C[2] - eye.z)) * wide;
      for (const s of [-1, 1]) { const e = q * 4 + (s < 0 ? 0 : 2), o = q * 6 + (s < 0 ? 0 : 3); at(x - (dz / l) * s * W, z + (dx / l) * s * W, C); pos[o] = C[0]; pos[o + 1] = C[1]; pos[o + 2] = C[2]; edge[e + 1] = a; }
      q++;
    };
    if (n < 2) { this.hide(); return; }
    // The head: as long as the line allows, three times as wide.
    let long = 0; const last = p[(n - 1) * 3 + 2], head = (at(p[(n - 1) * 3], p[(n - 1) * 3 + 1], C), max(0.07, 0.026 * hypot(C[0] - eye.x, C[1] - eye.y, C[2] - eye.z)));
    let from = n - 1, f = 0;
    while (from > 0) { const d = hypot(p[from * 3] - p[from * 3 - 3], p[from * 3 + 1] - p[from * 3 - 2]); if (long + d >= head) { f = (head - long) / d; break; } long += d; from--; }
    const ends = last > 0.6, m = min(n, this.most);
    if (!ends || from <= 0) for (let i = 0; i < m; i++) row(i, p[i * 3], p[i * 3 + 1], 1, p[i * 3 + 2]);
    else {
      const x = p[from * 3] + (p[from * 3 - 3] - p[from * 3]) * f, z = p[from * 3 + 1] + (p[from * 3 - 2] - p[from * 3 + 1]) * f;
      for (let i = 0; i < min(from, m); i++) row(i, p[i * 3], p[i * 3 + 1], 1, p[i * 3 + 2]);
      row(from - 1, x, z, 1, last); row(from - 1, x, z, 3.1, last); row(n - 1, p[(n - 1) * 3], p[(n - 1) * 3 + 1], 0.02, last);
    }
    this.mesh.geometry.setDrawRange(0, (q - 1) * 6);
    this.mesh.geometry.getAttribute('position').needsUpdate = true; this.mesh.geometry.getAttribute('edge').needsUpdate = true;
    this.mesh.visible = true;
  }
  hide() { this.mesh.visible = false; }
}
const C: V3 = [0, 0, 0];

/** A golf ball: dimples, and a thin red line around it by which one sees it roll. It shines a little in the dark. */
export class Ball3 {
  readonly mesh: THREE.Mesh;
  private x = 0; private z = 0; private axis = new THREE.Vector3(); private q = new THREE.Quaternion(); private fresh = true;
  readonly color = new THREE.Color(1, 1, 1);
  constructor(name = 'lawn-ball') {
    const m = lambert({
      name: 'golfball', uniforms: { uSkin: { value: this.color } }, vHead: 'varying vec3 vO;', vBegin: 'vO = position;', fHead: 'varying vec3 vO; uniform vec3 uSkin;',
      // Dimples in rows around the ball, each row turned by half a step.
      color: `vec3 o = normalize(vO); float px = length(fwidth(o)), la = asin(clamp(o.y, -1.0, 1.0)) * 5.1, row = floor(la + 0.5), ring = max(1.0, floor(cos(row / 5.1) * 32.0 + 0.5)), lo = (atan(o.z, o.x) / 6.2831853 + 0.5) * ring + mod(row, 2.0) * 0.5;
        float d = length(vec2((fract(lo) - 0.5) * 6.2831853 * cos(row / 5.1) / ring * 5.1, la - row)), dim = 1.0 - smoothstep(0.26, 0.42, d);
        vec3 c = uSkin * (1.0 - 0.20 * dim * (1.0 - smoothstep(0.03, 0.16, px)));
        c = mix(c, vec3(0.62, 0.02, 0.04), clamp((0.055 - abs(o.y)) / max(px, 0.004) + 0.5, 0.0, 1.0) * step(0.35, abs(o.x)) * (1.0 - smoothstep(0.3, 1.0, px)));
        diffuseColor.rgb = c; glow = c * (0.05 + 0.42 * uNight);`,
    });
    m.userData.own = true;
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), m);
    this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.name = name;
  }
  /** Put it somewhere, `r` is half its size. It turns by itself as far as it has rolled. */
  put(x: number, y: number, z: number, r: number, color = 0xffffff, rolls = true) {
    const o = this.mesh, dx = x - this.x, dz = z - this.z, d = hypot(dx, dz);
    if (!this.fresh && rolls && d > 1e-5 && d < 0.6) { this.axis.set(dz / d, 0, -dx / d); o.quaternion.premultiply(this.q.setFromAxisAngle(this.axis, d / 0.026)); }
    this.fresh = false; this.x = x; this.z = z; this.color.setHex(color, THREE.SRGBColorSpace);
    o.position.set(x, y, z); o.scale.setScalar(r); o.visible = true;
  }
  hide() { this.mesh.visible = false; this.fresh = true; }
}

/** A bag of clubs that leans on its two legs. `S` stands where it stands. */
export function clubbag(S: Shape) {
  S.tube([[0, 0.03, 0], [-0.2, 0.86, 0]], [0.125, 0.14], 10, 0x7a2b2b, M.FABRIC); S.tube([[-0.19, 0.84, 0], [-0.205, 0.9, 0]], [0.146, 0.146], 10, 0xefece2); for (const z of [-0.22, 0.22]) S.beam([-0.14, 0.6, 0], [-0.52, 0.01, z], 0.018, 0x26292b); S.box(0.1, 0.42, 0, 0.1, 0.4, 0.2, 0x8a3535, M.FABRIC);
  for (const [z, h, wood] of [[-0.06, 0.3, 1], [0.05, 0.26, 1], [0, 0.14, 0], [-0.02, 0.2, 0], [0.07, 0.16, 0]] as const) { S.beam([-0.19, 0.84, z], [-0.21 - h * 0.24, 0.88 + h, z * 1.4], 0.012, 0xb9bec2); if (wood) S.ball(-0.24 - h * 0.24, 0.89 + h, z * 1.4, 0.055, 0.035, 0.05, 6, 0x1d2733); else S.box(-0.23 - h * 0.24, 0.89 + h, z * 1.4, 0.07, 0.035, 0.02, 0xb9bec2); }
}
