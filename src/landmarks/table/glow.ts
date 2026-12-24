import * as THREE from 'three';
import { U } from '../../render/materials';
import { AXIS, DOOR, FLOOR, GLASS, side } from './plan';

const TALL = GLASS.y1 - GLASS.y0;
/** What one sees of the lantern from the street: light in the glass, a soft halo by night, and once a minute the shadow of a hand that puts something down. Close by it gives way to the room itself.
 *  By day a curtain blows out of the door. */
export class Glow {
  readonly root = new THREE.Group(); private uAt = { value: 0 }; private uK = { value: 1 }; private glass: THREE.Mesh; private halo: THREE.Mesh; private sail: THREE.Mesh; private t = 20;
  constructor() {
    const quad = (w: number, h: number, both: string, frag: string, add: boolean, order: number) => {
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { ...U, uAt: this.uAt, uK: this.uK },
        vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec3 up = normalize(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0)), r = normalize(cross(up, -normalize(c.xyz))); ' + both + ' gl_Position = projectionMatrix * vec4(c.xyz + r * position.x + up * position.y, 1.0); }',
        fragmentShader: `varying vec2 q; uniform float uNight, uAt, uK, uTime;\n${frag}` });
      m.userData.own = true; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.renderOrder = order; o.frustumCulled = false; return o;
    };
    // The glass. `uAt` runs from 0 to 1 while the hand goes by.
    this.glass = quad(GLASS.r * 1.86, TALL, '', /* glsl */ `
      float cap(vec2 p, vec2 a, vec2 b, float r) { vec2 u = p - a, v = b - a; return length(u - v * clamp(dot(u, v) / dot(v, v), 0.0, 1.0)) - r; }
      void main() {
        float k = uAt * 3.0, in1 = smoothstep(0.0, 1.0, k), low = smoothstep(0.9, 1.4, k) * (1.0 - smoothstep(1.7, 2.1, k)), out1 = smoothstep(2.0, 3.0, k);
        vec2 p = vec2(q.x, q.y * 1.39) - vec2(2.6 * (1.0 - in1) + 2.6 * out1, 0.38 - 0.42 * low), a = vec2(0.10, 0.02); float open = smoothstep(1.4, 1.7, k);
        float d = min(cap(p, vec2(0.16, 0.10), vec2(0.42, 0.20), 0.24), cap(p, vec2(0.5, 0.24), vec2(2.4, 0.75), 0.17)); for (int i = 0; i < 4; i++) { float f = float(i); vec2 s = vec2(-0.10 + f * 0.13, 0.02 + f * 0.02), e = s + vec2(-0.16 - 0.10 * open + f * 0.03, -0.30 + 0.05 * abs(f - 1.0)); d = min(d, cap(p, s, e, 0.062)); } d = min(d, cap(p, vec2(0.02, 0.06), vec2(-0.30 - 0.12 * open, -0.12), 0.066));
        float s = smoothstep(-0.03, 0.09, d) * 0.92 + 0.08, warm = 1.0 - 0.45 * smoothstep(-0.7, 1.0, q.y), edge = smoothstep(1.0, 0.82, abs(q.x));
        vec3 c = mix(vec3(1.0, 0.66, 0.28), vec3(1.0, 0.86, 0.56), smoothstep(0.7, -0.6, q.y)) * warm * s * mix(0.75, 1.5, uNight);
        gl_FragColor = vec4(c, uK * edge * mix(0.42, 0.96, uNight));
        #include <colorspace_fragment>
      }`, false, 3);
    this.halo = quad(26, 26, 'float far = max(1.0, length(c.xyz) / 260.0); c.xyz += (r * position.x + up * position.y) * (far - 1.0);', 'void main() { float r = length(q); float a = exp(-r * r * 11.0) * 0.40 + exp(-r * 15.0) * 0.8; gl_FragColor = vec4(vec3(1.0, 0.68, 0.32) * a * uNight * uK * smoothstep(1.0, 0.7, r) * (1.0 - 0.45 * smoothstep(0.25, 0.4, uAt) * smoothstep(0.75, 0.6, uAt)), 1.0); }', true, 4);
    const y = FLOOR + TALL * 0.5; this.glass.position.set(AXIS[0], y, AXIS[1]); this.halo.position.set(AXIS[0], y - 0.2, AXIS[1]);
    const g = new THREE.PlaneGeometry(1, 1, 14, 5), [dx, dz] = side(DOOR), m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uDir: { value: new THREE.Vector2(dx, dz) } },
      vertexShader: 'varying vec2 q; varying float vF; uniform float uTime; uniform vec2 uWind, uDir; void main() { q = uv; float s = uv.x, w = length(uWind), k = clamp(w / 7.0, 0.25, 1.0); vec2 d = normalize(mix(uDir, uWind / max(w, 0.1), 0.75 * s * k)); vec2 n = vec2(-d.y, d.x); float f = sin(s * 7.0 - uTime * (2.2 + 3.0 * k)) * 0.15 * s + sin(s * 13.0 - uTime * 5.1 + uv.y * 2.0) * 0.05 * s; vF = cos(s * 7.0 - uTime * (2.2 + 3.0 * k)); vec3 p = vec3(d.x * s * 2.1 + n.x * f, (uv.y - 0.5) * (0.5 + 0.12 * s) - s * s * (1.35 - 1.0 * k) - 0.02, d.y * s * 2.1 + n.y * f); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'varying vec2 q; varying float vF; uniform float uNight; uniform vec3 uSkyMid, uSunCol; void main() { vec3 c = vec3(0.93, 0.90, 0.82) * (uSkyMid * 0.55 + uSunCol * (0.36 + 0.16 * vF) * (1.0 - uNight)) + vec3(1.0, 0.6, 0.3) * 0.12 * uNight * (1.0 - q.x); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' });
    m.userData.own = true; this.sail = new THREE.Mesh(g, m); this.sail.frustumCulled = false; this.sail.position.set(AXIS[0] + dx * 0.5, FLOOR + 0.42, AXIS[1] + dz * 0.5); this.root.add(this.glass, this.halo, this.sail);
  }
  /** `d` from the lens to the lantern. */
  update(dt: number, d: number, on: boolean) {
    this.root.visible = on; if (!on) return; this.t += dt; if (this.t > 58) this.t = 0; this.uAt.value = Math.min(1, this.t / 7.5);
    this.uK.value = Math.min(1, Math.max(0, (d - 7) / 16)); this.glass.visible = this.halo.visible = this.uK.value > 0.01; this.sail.visible = d > 9 && U.uNight.value < 0.5;
  }
  /** For pictures and suites: the hand is somewhere on its way, 0 to 1. */
  at(k: number) { this.t = k * 7.5; }
}
