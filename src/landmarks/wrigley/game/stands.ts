import * as THREE from 'three';
import { lambert, U } from '../../../render/materials';
import { FLOOD, FLOOD_GLSL } from '../flood';
import { BLOCKS } from '../outfield';
import { OX, OZ, type Tier } from '../plan';
import { anySeat } from '../seats';
import { bench, free, frontOf } from './crowd';

/** A full house for the derby and for nine at-bats: up to 1,800 people of 28 triangles each, in one draw call. They come while the title is on the screen and leave afterwards.
 *  Everything they do is done by the shader: they get up where the ball comes down and reach for it, or all together. */
export const FULL = 1800, SOME = 600;

/** Trunk and head as boxes without a bottom, and two crossed strips for each arm. `part`: 0 trunk, 1 head, 2 and 3 arms; y runs from 0 to 1 in each. */
function figure() {
  const pos: number[] = [], nrm: number[] = [], part: number[] = [], idx: number[] = [];
  const quad = (c: number[][], n: number[], p: number) => { const v = pos.length / 3; for (const q of c) { pos.push(...q); nrm.push(...n); part.push(p); } idx.push(v, v + 1, v + 2, v, v + 2, v + 3); };
  for (const [p, a, b] of [[0, 0.125, 0.215], [1, 0.10, 0.092]]) {
    quad([[a, 0, b], [a, 0, -b], [a, 1, -b], [a, 1, b]], [1, 0, 0], p); quad([[-a, 0, -b], [-a, 0, b], [-a, 1, b], [-a, 1, -b]], [-1, 0, 0], p);
    quad([[-a, 0, b], [a, 0, b], [a, 1, b], [-a, 1, b]], [0, 0, 1], p); quad([[a, 0, -b], [-a, 0, -b], [-a, 1, -b], [a, 1, -b]], [0, 0, -1], p);
    quad([[-a, 1, b], [a, 1, b], [a, 1, -b], [-a, 1, -b]], [0, 1, 0], p);
  }
  for (const [p, s] of [[2, 1], [3, -1]]) { quad([[0, 0, 0.05 * s], [0, 0, -0.05 * s], [0, 1, -0.045 * s], [0, 1, 0.045 * s]], [1, 0, 0], p); quad([[-0.05, 0, 0], [0.05, 0, 0], [0.045, 1, 0], [-0.045, 1, 0]], [0, 0, s], p); }
  return { pos, nrm, part, idx };
}

const uFill = { value: 0 }, uSee = { value: new THREE.Vector4(0, 0, 20, 0) }, uMood = { value: new THREE.Vector4(0, 0, 0, 0) };
function material() {
  const m = lambert({
    name: 'wrigley-stands', uniforms: { uFlood: FLOOD, uFill, uSee, uMood },
    vHead: `attribute float part;\nattribute vec4 at, who;\nuniform float uFill;\nuniform vec4 uSee, uMood;\nvarying vec3 vTint;
      vec3 fan(vec3 p, out vec3 q) {
        // Who sits near the place gets up first, and everybody when something happens; nobody at the same moment.
        float d = distance(at.xz, uSee.xy), near = uSee.w * (1.0 - smoothstep(uSee.z * 0.4, uSee.z, d)), want = max(uMood.x, near), up = smoothstep(who.x * 0.55, who.x * 0.55 + 0.4, want), t = uTime * (5.0 + 2.5 * who.x) + who.x * 40.0;
        float here = smoothstep(who.w, who.w + 0.05, uFill * 1.05), arms = smoothstep(0.55, 1.0, up) * step(0.25, fract(who.x * 7.3)), hop = up * 0.05 * abs(sin(t)), top = mix(0.96, 1.42, up), sway = 0.012 * sin(uTime * 0.7 + who.x * 30.0);
        q = normal;
        if (part < 0.5) p.y *= top;
        else if (part < 1.5) p = vec3(p.x + 0.01, top + 0.02 + p.y * 0.25, p.z);
        else { float s = part < 2.5 ? 1.0 : -1.0; p.z += s * (0.235 + p.y * 0.12 * (0.6 + 0.4 * sin(t * 0.5 + s))); p.y = top - 0.07 + p.y * 0.60 * arms; p.x += p.y > top ? near * 0.22 : 0.0; if (arms < 0.01) p = vec3(0.0, 0.5, 0.0); }
        p.x += (near * 0.10 + sway) * max(0.0, p.y - 0.5); p.y += hop;
        p *= here * (0.93 + 0.12 * fract(who.x * 3.7));
        float yw = at.w + 1.5707963, c = cos(yw), n = sin(yw);
        q = vec3(q.x * c + q.z * n, q.y, -q.x * n + q.z * c);
        return vec3(p.x * c + p.z * n, p.y, -p.x * n + p.z * c) + at.xyz;
      }`,
    vNormal: 'vec3 fn;\nvec3 fp = fan(position, fn);\nvec3 objectNormal = fn;',
    vBegin: `transformed = fp;
      { float k = floor(who.y * 7.99), s = floor(who.z * 4.99);
        vec3 shirt = k < 2.0 ? vec3(0.045, 0.10, 0.30) : k < 3.0 ? vec3(0.78, 0.76, 0.70) : k < 4.0 ? vec3(0.52, 0.06, 0.06) : k < 5.0 ? vec3(0.32, 0.34, 0.36) : k < 6.0 ? vec3(0.10, 0.20, 0.42) : k < 7.0 ? vec3(0.62, 0.60, 0.52) : vec3(0.08, 0.10, 0.13);
        shirt = mix(shirt, shirt * 0.45 + vec3(0.03), uMood.w);
        vec3 skin = s < 1.0 ? vec3(0.78, 0.55, 0.42) : s < 2.0 ? vec3(0.60, 0.36, 0.22) : s < 3.0 ? vec3(0.36, 0.18, 0.09) : s < 4.0 ? vec3(0.70, 0.45, 0.30) : vec3(0.18, 0.09, 0.05);
        // Hair or a cap above the eyes.
        vec3 cap = fract(who.x * 5.1) < 0.45 ? vec3(0.05, 0.10, 0.28) : vec3(0.05, 0.035, 0.03);
        vTint = part < 0.5 ? mix(shirt * 0.55, shirt, step(0.35, position.y)) : part < 1.5 ? (position.y > 0.6 ? cap : skin) : skin; }`,
    fHead: `varying vec3 vTint;\n${FLOOD_GLSL}`,
    color: 'rm = vec4(flood(vWP, n), 1.0); gDry = roofed(vWP, n);\ndiffuseColor.rgb = weathered(vTint, n, w, 0.0);',
    glow: 'totalEmissiveRadiance += lampLight(diffuseColor.rgb, w, 0.0) * 0.5;',
  }, { side: THREE.DoubleSide });
  m.userData.own = true;
  return m;
}

const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export class Stands {
  readonly mesh: THREE.Mesh;
  private want = 0; private hot = 0; private hold = 0; private reach = 0; private grab = 0; private n = 0;
  constructor() {
    const f = figure(), g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(f.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(f.nrm, 3)); g.setAttribute('part', new THREE.Float32BufferAttribute(f.part, 1)); g.setIndex(f.idx);
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, material()); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.name = 'stands'; this.mesh.receiveShadow = true;
  }
  get full() { return this.want > 0; }
  get count() { return this.mesh.visible ? this.n : 0; }
  /** Share of the seats that are taken, 0 to 1. */
  get house() { return this.mesh.visible ? uFill.value : 0; }
  /** Give everybody a seat, clear of the places in `taken`. Most sit where the cameras look: in the bleachers, along both lines, behind the plate. */
  private seat(n: number, taken: readonly { x: number; z: number }[]) {
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry, rnd = dice(4711), at = new Float32Array(n * 4), who = new Float32Array(n * 4), used = new Set<string>(), key = (x: number, z: number) => `${Math.round(x / 0.5)},${Math.round(z / 0.5)}`;
    for (const t of taken) used.add(key(t.x, t.z));
    let i = 0;
    for (let tries = 0; i < n && tries < n * 12; tries++) {
      const w = rnd(); let s: { x: number; y: number; z: number; yaw: number };
      if (w < 0.42) { const b = BLOCKS[Math.floor(rnd() * BLOCKS.length)], row = Math.floor(rnd() * b.rows), e = rnd() * frontOf(b); if (!free(b, e, row)) continue; s = bench(b, e, row); }
      else { const id: Tier['id'] = w < 0.60 ? 'A' : w < 0.76 ? 'B' : w < 0.86 ? 'C' : w < 0.93 ? 'D' : 'E', q = anySeat(rnd, [id]); s = q; }
      const k = key(s.x, s.z); if (used.has(k)) continue; used.add(k);
      at.set([s.x - OX, s.y, s.z - OZ, s.yaw], i * 4); who.set([rnd(), rnd(), rnd(), rnd() * 0.95], i * 4); i++;
    }
    g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute('who', new THREE.InstancedBufferAttribute(who, 4)); this.n = i;
    this.mesh.position.set(OX, 0, OZ);
  }
  /** Let them in. They need about three seconds. */
  open(few: boolean, taken: readonly { x: number; z: number }[]) { const n = few ? SOME : FULL; if (!this.n || (this.n < SOME * 1.2) !== few) this.seat(n, taken); (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n; this.want = 1; this.mesh.visible = true; }
  close() { this.want = 0; }
  /** Nobody is near any more. */
  empty() { this.want = 0; uFill.value = 0; this.mesh.visible = false; (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = 0; }
  /** Everybody up, more or less (0 to 1), for some seconds. */
  rise(level: number, seconds: number) { this.hot = Math.max(this.hot, level); this.hold = Math.max(this.hold, seconds); }
  /** The ball comes down at x, z: those around get up and reach, more and more. */
  toward(x: number, z: number, strength: number, radius = 16) { uSee.value.set(x - OX, z - OZ, radius, uSee.value.w); this.reach = strength; }
  update(dt: number) {
    if (!this.mesh.visible) return;
    const go = this.want - uFill.value; uFill.value += Math.sign(go) * Math.min(Math.abs(go), dt / (this.want ? 2.8 : 6));
    if (!this.want && uFill.value <= 0.001) { this.empty(); return; }
    if ((this.hold -= dt) <= 0) this.hot = 0;
    const k = 1 - Math.exp(-3.4 * dt); uMood.value.x += (this.hot - uMood.value.x) * k; uMood.value.w = U.uSnow.value > 0.05 || U.uLeaf.value < 0.25 ? 1 : 0;
    this.grab += (this.reach - this.grab) * (1 - Math.exp(-5 * dt)); uSee.value.w = this.grab;
  }
}
