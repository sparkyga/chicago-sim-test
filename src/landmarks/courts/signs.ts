import * as THREE from 'three';
import { DISPLAY } from '../../game/art';

/** What a sign is: a soft shadow and a thin ring on the ground, a chalk cross, a ring around the ball that faces the eye, chalk writing, the mark of a ball, a flash, two soles to stand on. */
export const SHADE = 0, LAND = 1, CROSS = 2, RING = 3, WORDS = 4, MARK = 5, FLASH = 6, SOLES = 7;
/** Signs that face the eye are drawn this much nearer than they are, clear of the ball. */
const PULL = 0.14;
/** Lines of writing, each on a strip of one picture. */
const LINES = 3, WIDE = 512, TALL = 96;

/** The quiet signs of tennis and pickleball, all in one draw call. Later ones lie on top of earlier ones. */
export class Signs {
  readonly mesh: THREE.Mesh;
  private place: THREE.Vector4[] = []; private look: THREE.Vector4[] = [];
  private said: string[] = Array(LINES).fill('');
  private pen: CanvasRenderingContext2D | null = null;
  private tex = { value: null as THREE.CanvasTexture | null };

  /** Each sign has a kind; writing has the number of its line as well. */
  constructor(readonly kinds: (number | [kind: number, line: number])[]) {
    const pos: number[] = [], id: number[] = [], idx: number[] = [], n = kinds.length;
    kinds.forEach((q, i) => {
      const [k, line] = Array.isArray(q) ? q : [q, 0];
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, k + line * 16); id.push(i); }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
      this.place.push(new THREE.Vector4()); this.look.push(new THREE.Vector4());
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
      uniforms: { uPlace: { value: this.place }, uLook: { value: this.look }, uText: this.tex },
      // place: where, and half the size. look: strength, tone (0 white, 1 gold, -1 dark), one more number, and which way it lies.
      vertexShader: `attribute float id; uniform vec4 uPlace[${n}], uLook[${n}]; varying vec2 q; varying vec4 v; varying float k, line;
        void main() {
          int i = int(id + 0.5); vec4 p = uPlace[i]; v = uLook[i]; q = position.xy; line = floor(position.z / 16.0 + 0.01); k = position.z - line * 16.0;
          vec4 e; vec2 o = position.xy;
          if (k > 1.5 && k < 2.5) o.y *= 2.4; else if (k > 3.5 && k < 4.5) o *= vec2(${(WIDE / TALL).toFixed(3)}, 2.7); // chalk letters are long, to be read from low down
          if (k > 2.5 && k < 3.5 || k > 5.5 && k < 6.5) { e = viewMatrix * vec4(p.xyz, 1.0); e.xy += o * p.w; if (k < 4.0) e.xyz *= 0.75; else e.z += ${PULL}; }
          else { float c = cos(v.w), s = sin(v.w); e = viewMatrix * vec4(p.x + (c * o.x - s * o.y) * p.w, p.y, p.z - (s * o.x + c * o.y) * p.w, 1.0); }
          gl_Position = v.x > 0.0 ? projectionMatrix * e : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `varying vec2 q; varying vec4 v; varying float k, line; uniform sampler2D uText;
        float grain(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          const vec3 gold = vec3(1.0, 0.66, 0.13), dark = vec3(0.05, 0.08, 0.10), white = vec3(0.97, 0.96, 0.92);
          float d = length(q), e = max(fwidth(d), 1e-4), a = 0.0; vec3 c = v.y < 0.0 ? dark * 1.6 : mix(white, gold, v.y);
          if (k < 0.5) { a = 0.55 * smoothstep(1.0, 0.25, d); c = vec3(0.02, 0.03, 0.05); }
          else if (k < 1.5 || (k > 2.5 && k < 3.5)) { // a ring with a dark edge, for courts under snow; v.z is how thick
            float x = abs(d - 0.79), l = clamp((v.z - x) / e + 0.5, 0.0, 1.0), rim = clamp((v.z + max(e * 1.3, 0.02) - x) / e + 0.5, 0.0, 1.0);
            c = mix(dark, mix(white, gold, max(v.y, 0.0)), l); a = mix(rim * 0.45, 1.0, l);
          } else if (k < 2.5) { // two strokes of chalk
            vec2 r = vec2(q.x + q.y, q.x - q.y) * 0.7071, w = max(fwidth(r), vec2(1e-4)); float h = max(v.z, 0.09);
            float x1 = clamp((h - abs(r.x)) / w.x + 0.5, 0.0, 1.0) * clamp((0.86 - abs(r.y)) / w.y + 0.5, 0.0, 1.0), x2 = clamp((h - abs(r.y)) / w.y + 0.5, 0.0, 1.0) * clamp((0.86 - abs(r.x)) / w.x + 0.5, 0.0, 1.0);
            a = max(x1, x2) * (0.72 + 0.28 * grain(q * 26.0));
          } else if (k < 4.5) {
            float t = texture2D(uText, vec2(q.x * 0.5 + 0.5, (line + 0.5 + q.y * 0.5) / ${LINES}.0)).r;
            a = t * (0.80 + 0.20 * grain(q * vec2(230.0, 60.0)));
          } else if (k < 5.5) { a = smoothstep(1.0, 0.72, d) * (0.75 + 0.25 * grain(q * 14.0)); }
          else if (k > 6.5) { // left and right shoe, turned out a little: the ball of the foot, the heel, and a gap between them
            vec2 r = vec2(abs(q.x) - 0.62, q.y); r = vec2(r.x * 0.96 - r.y * 0.28, r.x * 0.28 + r.y * 0.96);
            float f = length((r - vec2(0.0, 0.24)) / vec2(0.19, 0.36)), h = length((r - vec2(-0.01, -0.40)) / vec2(0.15, 0.21)), w = max(fwidth(r.y) * 3.0, 0.05);
            a = max(smoothstep(1.0 + w, 1.0 - w, f), smoothstep(1.0 + w, 1.0 - w, h)) * (0.78 + 0.22 * grain(q * 22.0));
          }
          else { // a flash: a disc that opens into thin rays
            float t = atan(q.y, q.x), ray = pow(max(0.0, cos(t * 4.0 + 0.4)), 22.0); a = max(smoothstep(0.42, 0.0, d), ray * smoothstep(1.0, 0.12, d) * 0.9); c = mix(white, gold, smoothstep(0.1, 0.9, d));
          }
          a *= v.x;
          if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    m.userData.own = true;
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 12; this.mesh.visible = false;
  }

  /** Place sign i. `size` is half of its height in metres; `a` its strength; `tone` 0 white, 1 gold, below 0 dark; `n` how thick; `yaw` which way writing lies. */
  show(i: number, x: number, y: number, z: number, size: number, a: number, tone = 0, n = 0, yaw = 0) { this.place[i].set(x, y, z, size); this.look[i].set(a, tone, n, yaw); this.mesh.visible = true; }
  hide(i: number) { this.look[i].x = 0; if (this.look.every((l) => l.x <= 0)) this.mesh.visible = false; }
  hideAll() { for (const l of this.look) l.x = 0; this.mesh.visible = false; }

  /** What is written on a line: "3 : 5", "out". */
  write(line: number, text: string) {
    if (this.said[line] === text) return;
    this.said[line] = text;
    if (!this.pen) {
      const c = document.createElement('canvas'); c.width = WIDE; c.height = TALL * LINES; this.pen = c.getContext('2d')!;
      const t = (this.tex.value = new THREE.CanvasTexture(c)); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
    }
    const p = this.pen, y = (LINES - 1 - line) * TALL;
    p.fillStyle = '#000'; p.fillRect(0, y, WIDE, TALL);
    p.fillStyle = '#fff'; p.textAlign = 'center'; p.textBaseline = 'alphabetic';
    let s = TALL * 0.98; p.font = `800 ${s}px ${DISPLAY}`; s *= min(1, (WIDE * 0.96) / max(1, p.measureText(text).width)); p.font = `800 ${s}px ${DISPLAY}`;
    p.fillText(text, WIDE / 2, y + TALL * 0.5 + s * 0.36);
    this.tex.value!.needsUpdate = true;
  }
  dispose() { this.tex.value?.dispose(); }
}
const { min, max } = Math;
