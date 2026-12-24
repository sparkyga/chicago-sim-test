import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';

/** The ten digits side by side: red is the figure itself, green the figure with an edge around it. Drawn when the first one is
 *  needed, because the lettering may not have loaded before. */
let digits: THREE.Texture | null = null;
const font = () => {
  if (digits) return digits;
  digits = paint(670, 128, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    c.font = `800 ${h * 0.94}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    for (let i = 0; i < 10; i++) { c.strokeStyle = '#0f0'; c.lineWidth = 11; c.strokeText(`${i}`, (i + 0.5) * 67, h * 0.85); c.fillStyle = '#ff0'; c.fillText(`${i}`, (i + 0.5) * 67, h * 0.85); }
  });
  digits.generateMipmaps = false; digits.minFilter = digits.magFilter = THREE.LinearFilter;
  digits.userData.shared = true;
  return digits;
};

/** Signs that face the eye are drawn this much nearer than they are, clear of the ball beside them. */
export const PULL = 0.14;

/** Quiet signs over the picture, all in one draw call:
 *  0 an arc beside a ball, 1 a soft shadow on the ground, 2 a thin ring on the ground, 3 a ring around a ball,
 *  4 a number in the air, 5 a number chalked on the ground, 6 the same with a dark edge, for snow. */
export class Cues {
  readonly mesh: THREE.Mesh;
  private place: THREE.Vector4[] = []; private look: THREE.Vector4[] = [];
  private font = { value: null as THREE.Texture | null };
  /** Kinds in the order of the calls to `show`. Later ones lie on top. */
  constructor(readonly kinds: number[]) {
    const pos: number[] = [], id: number[] = [], idx: number[] = [], n = kinds.length;
    kinds.forEach((k, i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, k); id.push(i); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); this.place.push(new THREE.Vector4()); this.look.push(new THREE.Vector4()); });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
      uniforms: { uPlace: { value: this.place }, uLook: { value: this.look }, uFont: this.font },
      vertexShader: `attribute float id; uniform vec4 uPlace[${n}], uLook[${n}]; varying vec2 q; varying float k; varying vec4 v;
        void main() {
          int i = int(id + 0.5); vec4 p = uPlace[i]; k = position.z; v = uLook[i]; q = position.xy;
          vec4 e; vec2 o = position.xy * vec2(k > 3.5 ? 1.6 : 1.0, k > 4.5 ? 3.3 : 1.0); // chalk figures are long, to be read from low down
          if (k > 0.5 && k < 2.5 || k > 4.5) { float a = k > 4.5 ? v.z : 0.0; e = viewMatrix * vec4(p.x + (cos(a) * o.x - sin(a) * o.y) * p.w, p.y, p.z - (sin(a) * o.x + cos(a) * o.y) * p.w, 1.0); }
          else { e = viewMatrix * vec4(p.xyz, 1.0); e.xy += vec2(o.x * p.w, o.y * abs(p.w)); if (k > 2.5 && k < 3.5) e.xyz *= 0.75; else e.z += ${PULL}; } // the ring stays clear of the ground
          gl_Position = v.w > 0.0 ? projectionMatrix * e : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      // Arc: v.x how full, v.y from where it is right, v.z where it was let go (or -1), v.w strength.
      // Ring: v.x how thick, v.y how golden. Number: v.x which one, v.y how golden, or below 0 for a dark one, v.z which way it lies.
      fragmentShader: `varying vec2 q; varying float k; varying vec4 v; uniform sampler2D uFont;
        void main() {
          const vec3 gold = vec3(1.0, 0.66, 0.13), dark = vec3(0.05, 0.08, 0.10);
          float d = length(q), e = max(fwidth(d), 1e-4), a = 0.0; vec3 c = vec3(0.97, 0.96, 0.92);
          if (k < 0.5) {
            float t = atan(q.y, q.x) / 2.3 + 0.5, w = clamp(e * 2.0, 0.020, 0.07), r = 0.84, x = abs(d - r); // t: 0 at the lower end, 1 at the upper one
            if (q.x < 0.0 || t < -0.05 || t > 1.05) discard;
            float ft = max(fwidth(t), 1e-4), ends = clamp(t / ft + 0.5, 0.0, 1.0) * clamp((1.0 - t) / ft + 0.5, 0.0, 1.0), good = clamp((t - v.y) / ft + 0.5, 0.0, 1.0) * ends, on = clamp((v.x - t) / ft + 0.5, 0.0, 1.0);
            float h = w * mix(1.0, 1.9, good), line = clamp((h - x) / e + 0.5, 0.0, 1.0) * ends, rim = clamp((h + max(e * 1.6, 0.012) - x) / e + 0.5, 0.0, 1.0) * ends;
            // Dark edge, so that it shows on a white board as well as against the trees.
            c = mix(dark, mix(c, gold, good), line);
            a = mix(rim * 0.42, mix(mix(0.42, 1.0, on), mix(0.75, 1.0, on), good), line);
            if (v.z >= 0.0) { float m = clamp((0.020 - abs(t - v.z)) / ft + 0.5, 0.0, 1.0) * clamp((w * 3.4 - x) / e + 0.5, 0.0, 1.0); a = max(a, m); c = mix(c, vec3(1.0), m); }
          } else if (k < 1.5) { a = 0.55 * smoothstep(1.0, 0.25, d); c = vec3(0.02, 0.03, 0.05); }
          else if (k < 3.5) { // the same dark edge, for courts under snow
            float h = v.x, x = abs(d - 0.79), line = clamp((h - x) / e + 0.5, 0.0, 1.0), rim = clamp((h + max(e * 1.3, 0.02) - x) / e + 0.5, 0.0, 1.0);
            c = mix(dark, mix(c, gold, v.y), line); a = mix(rim * 0.45, 1.0, line);
          } else {
            float m = v.x > 99.5 ? 3.0 : v.x > 9.5 ? 2.0 : 1.0, at = q.x * 1.6 / 1.04 + m * 0.5, i = floor(at);
            if (i < 0.0 || i >= m) discard;
            float n = mod(floor(v.x / pow(10.0, m - 1.0 - i) + 0.001), 10.0);
            vec2 t = texture2D(uFont, vec2((n + clamp(at - i, 0.01, 0.99)) / 10.0, q.y * 0.5 + 0.5)).rg;
            c = v.y < 0.0 ? dark * 2.0 : mix(c, gold, v.y);
            if (k < 4.5 || k > 5.5) { c = mix(dark, c, t.r); a = max(t.g * (k > 5.5 ? 0.66 : 0.5), t.r); } else a = t.r;
          }
          a *= v.w;
          if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    m.userData.own = true;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 12;
  }
  /** Place sign i. `size` is its half height in metres, negative to mirror it, `alpha` 0 hides it. */
  show(i: number, x: number, y: number, z: number, size: number, alpha: number, a = 0, b = 0, c = -1) { this.place[i].set(x, y, z, size); this.look[i].set(a, b, c, alpha); this.mesh.visible = true; if (this.kinds[i] > 3) this.font.value ??= font(); }
  hide(i: number) { this.look[i].w = 0; if (this.look.every((l) => l.w <= 0)) this.mesh.visible = false; }
}
