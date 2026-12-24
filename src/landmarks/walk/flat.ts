/** A flat figure in the world: one sheet a few centimetres in front of a wall or over the ground, on which a shader draws the strokes of `Ink`. Sharp from any distance. */
import * as THREE from 'three';
import { Ink, MOST } from './ink';

const HEAD = /* glsl */ `varying vec2 vP;\nvoid main() { vP = at; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
const DRAW = /* glsl */ `
varying vec2 vP;
uniform vec4 uAt[${MOST}], uR[${MOST}];
uniform int uN;
uniform vec4 uInk, uHole;
uniform float uDark;
void main() {
  // What lies beyond the edge of the wall is not there.
  if (vP.x > uHole.x && vP.x < uHole.y || vP.x > uHole.z && vP.x < uHole.w) discard;
  float e = max(length(dFdx(vP)), length(dFdy(vP))) * 0.6, k = 0.0, cut = 1.0, on = 0.0, all_ = 9.0;
  for (int i = 0; i < ${MOST}; i++) {
    if (i >= uN) break;
    vec4 a = uAt[i], r = uR[i];
    vec2 q = vP - a.xy, d = a.zw - a.xy;
    float t = clamp(dot(q, d) / (dot(d, d) + 1e-9), 0.0, 1.0), s;
    if (r.y < 0.0) s = abs(length(q) - length(d)) + r.y; // a wheel: from its middle to its rim, as thick as r.y
    else s = length(q - d * t) - mix(abs(r.x), r.y, t);
    float g = mix(r.z, r.w, t);
    if (r.x < 0.0) { k = max(min(k, cut), on); cut = 1.0; on = 0.0; }
    if (g > 0.0) cut = min(cut, smoothstep(-e, e, s - g));
    on = max(on, smoothstep(e, -e, s));
    all_ = min(all_, s);
  }
  k = max(min(k, cut), on);
  float rim = mix(0.72 * (1.0 - smoothstep(0.012, 0.075, all_)), 0.86 * (1.0 - smoothstep(0.05, 0.34, all_)), uDark);
  float a = max(k, rim) * uInk.a;
  if (a < 0.004) discard;
  gl_FragColor = vec4(uInk.rgb * k + vec3(0.03, 0.03, 0.05) * (1.0 - k), a);
  #include <colorspace_fragment>
}`;
/** The light he throws on what is behind him: the wall itself gets brighter, bricks and all. */
const SHINE = /* glsl */ `
varying vec2 vP;
uniform vec4 uSpine, uInk, uHole;
uniform float uWide, uGain;
void main() {
  if (vP.x > uHole.x && vP.x < uHole.y || vP.x > uHole.z && vP.x < uHole.w) discard;
  vec2 q = vP - uSpine.xy, d = uSpine.zw - uSpine.xy;
  float s = length(q - d * clamp(dot(q, d) / (dot(d, d) + 1e-6), 0.0, 1.0)) / uWide;
  float h = exp(-s * s * 5.0) * smoothstep(1.0, 0.7, s);
  gl_FragColor = vec4(uInk.rgb * h * 0.95 * uGain * uInk.a, 1.0);
}`;

/** Where a point of the picture lies in the world: along the wall, up. */
export type Lay = (h: number, v: number, out: number[]) => void;
const P = [0, 0, 0];

function sheet(cols: number, rows: number) {
  const g = new THREE.BufferGeometry(), n = (cols + 1) * (rows + 1), idx: number[] = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('at', new THREE.BufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  g.setIndex(idx);
  return g;
}

export class Flat {
  readonly root = new THREE.Group(); readonly ink = new Ink();
  private readonly mesh: THREE.Mesh; private readonly glow: THREE.Mesh | null = null;
  readonly color = new THREE.Vector4(0.93, 0.97, 1, 1); /** Two stretches along the wall where there is none. */ readonly hole = new THREE.Vector4(9e3, 9e3, 9e3, 9e3); private readonly spine = new THREE.Vector4(); private readonly n = { value: 0 };
  /** How bright what is behind it gets: less indoors. */ readonly gain = { value: 1 };
  /** 0 to 1: a wide dark ground around him, for snow. */ readonly dark = { value: 0 };
  /** `shine` is how far its light goes, 0 for none. */
  constructor(shine = 1.15, private readonly cols = 8, private readonly rows = 4) {
    const own = (m: THREE.ShaderMaterial) => { m.userData.own = true; return m; }, uInk = { value: this.color }, uHole = { value: this.hole };
    const base = { transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, vertexShader: `attribute vec2 at;\n${HEAD}` };
    this.mesh = new THREE.Mesh(sheet(cols, rows), own(new THREE.ShaderMaterial({ ...base, name: 'walk-ink', fragmentShader: DRAW, uniforms: { uAt: { value: this.ink.at }, uR: { value: this.ink.r }, uN: this.n, uInk, uHole, uDark: this.dark } })));
    this.mesh.renderOrder = 6; this.mesh.frustumCulled = false; this.root.add(this.mesh);
    if (shine > 0) {
      this.glow = new THREE.Mesh(sheet(cols, rows), own(new THREE.ShaderMaterial({ ...base, name: 'walk-shine', fragmentShader: SHINE, uniforms: { uSpine: { value: this.spine }, uWide: { value: shine }, uGain: this.gain, uInk, uHole }, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor })));
      this.glow.renderOrder = 5; this.glow.frustumCulled = false; this.root.add(this.glow);
    }
    this.root.visible = false; this.shine = shine;
  }
  private readonly shine: number;
  /** After the strokes have changed: put the sheet where they are. */
  lay(f: Lay) {
    const { ink } = this; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (let i = 0; i < ink.n * 4; i += 4) {
      const wheel = ink.r[i + 1] < 0 ? Math.hypot(ink.at[i + 2] - ink.at[i], ink.at[i + 3] - ink.at[i + 1]) : 0, r = Math.max(Math.abs(ink.r[i]), Math.abs(ink.r[i + 1])) + wheel + 0.08 + 0.3 * this.dark.value;
      x0 = Math.min(x0, ink.at[i] - r, ink.at[i + 2] - r); x1 = Math.max(x1, ink.at[i] + r, ink.at[i + 2] + r); y0 = Math.min(y0, ink.at[i + 1] - r, ink.at[i + 3] - r); y1 = Math.max(y1, ink.at[i + 1] + r, ink.at[i + 3] + r);
    }
    this.n.value = ink.n; this.root.visible = ink.n > 0 && this.color.w > 0.01;
    if (!this.root.visible) return;
    this.fill(this.mesh, f, x0, x1, y0, y1);
    if (this.glow) { const s = this.shine, m = (x0 + x1) / 2, w = Math.max(0, (x1 - x0) / 2 - (y1 - y0) / 2); this.spine.set(w ? m - w : m, w ? (y0 + y1) / 2 : y0 + 0.3, w ? m + w : m, w ? (y0 + y1) / 2 : y1 - 0.3); this.fill(this.glow, f, x0 - s, x1 + s, y0 - s * 0.6, y1 + s); }
  }
  private fill(o: THREE.Mesh, f: Lay, x0: number, x1: number, y0: number, y1: number) {
    const p = o.geometry.attributes.position as THREE.BufferAttribute, a = o.geometry.attributes.at as THREE.BufferAttribute, q = p.array as Float32Array, b = a.array as Float32Array; 
    for (let i = 0; i <= this.cols; i++) for (let j = 0; j <= this.rows; j++) { const n = j * (this.cols + 1) + i, h = x0 + ((x1 - x0) * i) / this.cols, v = y0 + ((y1 - y0) * j) / this.rows; f(h, v, P); q[n * 3] = P[0]; q[n * 3 + 1] = P[1]; q[n * 3 + 2] = P[2]; b[n * 2] = h; b[n * 2 + 1] = v; }
    p.needsUpdate = a.needsUpdate = true;
  }
  hide() { this.root.visible = false; }
  dispose() { this.root.removeFromParent(); for (const o of [this.mesh, this.glow]) if (o) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }
}
