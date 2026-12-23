import * as THREE from 'three';
import { Shape } from '../world/build/shape';
import { geometry } from './models';
import { lambert, U } from './materials';

/** What a person is doing. The order matters: the shader uses the index. */
export const MODES = ['stand', 'walk', 'sit', 'cheer', 'wave', 'clap', 'point', 'shout', 'work', 'carry', 'phone', 'pitch', 'bat', 'lean', 'dance', 'crouch', 'toss'] as const;
export type Mode = (typeof MODES)[number];
/** Things a person may wear or carry. */
export const WEAR = { cap: 1, longHair: 2, backpack: 4, coat: 8, beanie: 16, apron: 32, tray: 64, bag: 128, skirt: 256, vest: 512 } as const;

export interface Folk { skin: number; hair: number; top: number; low: number; /** Colour of the cap, apron, vest or bag. */ accent: number; wear: number }
export interface Person {
  x: number; y: number; z: number;
  /** 0 faces north, like the player. */
  yaw: number;
  mode: Mode;
  /** Metres per second, for the walking animation. Moving is up to the caller. */
  speed: number;
  /** 1 is an adult of average height. */
  scale: number;
  folk: Folk;
  /** Keeps people out of step with each other. */
  phase: number;
  /** Steps taken so far, as a part of a full stride. People counts it while they walk. */
  stride: number;
  hidden?: boolean;
}

const SKIN = 200, TOP = 201, LOW = 202, HAIR = 203, ACC = 204;
const SHOE = 0x2a2a2c;

/** One figure, 1.75 m tall. +x forward, +z right. Limb ids: 0 body, 1 head, 2/3 upper arm, 4/5 lower arm, 6/7 thigh, 8/9 shin (right, left). */
function figure(near: boolean) {
  const limb: number[] = [], opt: number[] = [], S = new Shape(), n = near ? 8 : 4;
  const part = (l: number, o: number, f: () => void) => { const a = S.v; f(); for (let i = a; i < S.v; i++) { limb.push(l); opt.push(o); } };
  const W = 0xffffff;
  if (near) {
    part(0, 0, () => { S.tube([[0, 0.84, 0], [0, 0.95, 0], [0, 1.12, 0], [0, 1.32, 0], [0, 1.42, 0], [0, 1.46, 0]], [[0.172, 0.128], [0.158, 0.116], [0.15, 0.105], [0.185, 0.118], [0.14, 0.085], [0.07, 0.06]], 10, W, TOP); S.tube([[0, 0.8, 0], [0, 0.9, 0]], [[0.14, 0.1], [0.152, 0.108]], 10, W, LOW); S.tube([[0, 1.44, 0], [0.01, 1.54, 0]], [0.05, 0.047], 6, W, SKIN); });
    part(1, 0, () => { S.ball(0, 1.635, 0, 0.1, 0.125, 0.09, 10, W, SKIN); S.ball(0.1, 1.62, 0, 0.018, 0.022, 0.014, 5, W, SKIN); S.ball(-0.012, 1.65, 0, 0.108, 0.128, 0.098, 10, W, HAIR, 0.18, 1); S.ball(-0.045, 1.625, 0, 0.075, 0.085, 0.092, 8, W, HAIR, -0.7, 0.7); for (const s of [1, -1]) S.box(0.09, 1.645, s * 0.036, 0.012, 0.018, 0.014, 0x1f1a19); });
    for (const [i, s] of [[0, 1], [1, -1]]) {
      part(2 + i, 0, () => S.tube([[0, 1.385, s * 0.2], [0, 1.25, s * 0.215], [0, 1.12, s * 0.22]], [0.055, 0.05, 0.043], 7, W, TOP));
      part(4 + i, 0, () => { S.tube([[0, 1.12, s * 0.22], [0, 0.88, s * 0.22]], [0.038, 0.028], 6, W, SKIN); S.ball(0, 0.845, s * 0.22, 0.032, 0.05, 0.024, 6, W, SKIN); });
      part(4 + i, 8, () => S.tube([[0, 1.13, s * 0.22], [0, 0.89, s * 0.22]], [0.05, 0.042], 7, W, TOP));
      part(6 + i, 0, () => S.tube([[0, 0.88, s * 0.073], [0, 0.78, s * 0.076], [0, 0.47, s * 0.08]], [0.074, 0.08, 0.06], 7, W, LOW));
      part(8 + i, 0, () => { S.tube([[0, 0.48, s * 0.08], [0, 0.09, s * 0.08]], [0.06, 0.045], 7, W, LOW); S.box(0.05, 0.045, s * 0.08, 0.26, 0.09, 0.095, SHOE); });
    }
  } else {
    part(0, 0, () => { S.box(0, 1.15, 0, 0.21, 0.62, 0.36, W, TOP, 'b'); });
    part(1, 0, () => { S.box(0.005, 1.61, 0, 0.18, 0.22, 0.17, W, SKIN); S.box(-0.012, 1.72, 0, 0.2, 0.09, 0.19, W, HAIR, 'b'); });
    for (const [i, s] of [[0, 1], [1, -1]]) {
      part(2 + i, 0, () => S.box(0, 1.26, s * 0.215, 0.09, 0.3, 0.09, W, TOP));
      part(4 + i, 0, () => S.box(0, 0.98, s * 0.215, 0.075, 0.3, 0.07, W, SKIN));
      part(6 + i, 0, () => S.box(0, 0.67, s * 0.08, 0.14, 0.42, 0.135, W, LOW, 'tb'));
      part(8 + i, 0, () => S.box(0.01, 0.24, s * 0.08, 0.13, 0.48, 0.12, W, LOW, 't'));
    }
  }
  // Extras. Unwanted ones are folded away in the shader.
  part(1, 1, () => { S.ball(-0.012, 1.655, 0, 0.124, 0.14, 0.114, near ? 10 : n, W, ACC, 0.1, 1); S.box(0.135, 1.675, 0, 0.12, 0.014, 0.15, W, ACC); });
  part(1, 2, () => S.tube([[-0.05, 1.68, 0], [-0.075, 1.5, 0], [-0.08, 1.36, 0]], [[0.1, 0.075], [0.105, 0.05], [0.085, 0.03]], n, W, HAIR));
  part(0, 4, () => { S.box(-0.19, 1.2, 0, 0.16, 0.42, 0.28, W, ACC); });
  part(0, 8, () => S.tube([[0, 0.66, 0], [0, 0.95, 0], [0, 1.34, 0], [0, 1.45, 0]], [[0.19, 0.15], [0.175, 0.135], [0.2, 0.14], [0.12, 0.095]], n, W, TOP));
  part(1, 16, () => { S.ball(-0.012, 1.655, 0, 0.126, 0.147, 0.116, near ? 10 : n, W, ACC, 0.05, 1); S.ball(-0.012, 1.81, 0, 0.03, 0.03, 0.03, 5, W, ACC); });
  part(0, 32, () => { S.box(0.125, 0.98, 0, 0.02, 0.62, 0.27, W, ACC); });
  part(4, 64, () => { S.box(0.17, 0.83, -0.2, 0.42, 0.04, 0.62, 0xb9bcbf); for (let i = 0; i < 6; i++) S.box(0.06 + (i % 2) * 0.2, 0.9, -0.4 + Math.floor(i / 2) * 0.2, 0.09, 0.11, 0.09, i % 3 ? 0xf3e3b0 : 0xd8432f); });
  part(5, 128, () => { S.box(0.02, 0.62, -0.23, 0.26, 0.32, 0.1, W, ACC); });
  part(0, 256, () => S.tube([[0, 0.9, 0], [0, 0.835, 0], [0, 0.7, 0], [0, 0.52, 0]], [[0.13, 0.09], [0.158, 0.116], [0.19, 0.16], [0.225, 0.2]], near ? 10 : 4, W, LOW));
  part(0, 512, () => S.tube([[0, 0.86, 0], [0, 0.95, 0], [0, 1.12, 0], [0, 1.32, 0], [0, 1.43, 0]], [[0.182, 0.138], [0.169, 0.127], [0.161, 0.116], [0.196, 0.129], [0.144, 0.094]], near ? 10 : n, W, ACC));
  const g = geometry(S.done()), I = new THREE.InstancedBufferGeometry();
  for (const k of ['position', 'normal', 'pcol']) I.setAttribute(k, g.getAttribute(k));
  I.setIndex(g.getIndex());
  I.setAttribute('limb', new THREE.BufferAttribute(new Float32Array(limb), 1));
  I.setAttribute('opt', new THREE.BufferAttribute(new Float32Array(opt), 1));
  return I;
}

const HEAD = /* glsl */ `
attribute float limb, opt;
attribute vec4 at;   // x, y, z, yaw
attribute vec4 doing; // mode, phase, speed, scale
attribute vec3 cSkin, cTop, cLow, cHair;
attribute vec4 cAcc; // colour, wear bits
vec3 pv, nv;
void rotF(vec3 o, float a) { float c = cos(a), s = sin(a); vec3 d = pv - o; pv = o + vec3(d.x * c - d.y * s, d.x * s + d.y * c, d.z); nv = vec3(nv.x * c - nv.y * s, nv.x * s + nv.y * c, nv.z); }
void rotS(vec3 o, float a) { float c = cos(a), s = sin(a); vec3 d = pv - o; pv = o + vec3(d.x, d.y * c + d.z * s, -d.y * s + d.z * c); nv = vec3(nv.x, nv.y * c + nv.z * s, -nv.y * s + nv.z * c); }
/** Bend the figure. Angles: positive swings a limb forward; the second arm angle lifts it sideways. */
void person(float t) {
  int m = int(doing.x + 0.5), L = int(limb + 0.5);
  float ph = doing.y * 6.2832, w = t + doing.y * 9.0, sd = (L & 1) == 0 ? 1.0 : -1.0; // right, left
  float hip = 0.0, knee = 0.0, sh = 0.05, up = 0.06, el = 0.12, over = 0.0, lean = 0.0, bob = 0.0, nod = 0.0, turn = 0.0;
  if (m == 1) { // walk, run
    float run = smoothstep(2.2, 3.4, doing.z), a = ph, s = sin(a) * sd; // the steps are counted outside, so a change of pace does not make the legs spin
    hip = s * mix(0.52, 0.85, run); knee = -max(0.0, -cos(a) * sd) * mix(0.75, 1.5, run) - 0.05; sh = -s * mix(0.5, 0.9, run); el = mix(0.22, 1.35, run); lean = mix(0.03, 0.16, run); bob = -0.02 + 0.035 * abs(cos(a));
  } else if (m == 2) { hip = 1.5; knee = -1.5; sh = 0.55; el = 0.75; bob = -0.44; nod = 0.05 * sin(w * 0.6); }
  else if (m == 3) { float j = abs(sin(w * 5.0)); sh = 2.75 + 0.25 * sin(w * 9.0 + sd); up = 0.35; el = 0.35 * j; bob = 0.10 * j; knee = -0.25 * (1.0 - j); hip = 0.13 * (1.0 - j); }
  else if (m == 4) { if (sd > 0.0) { sh = 0.35; up = 2.45 + 0.28 * sin(w * 7.0); el = 0.35; } }
  else if (m == 5) { sh = 0.95; up = -0.12 + 0.20 * abs(sin(w * 8.0)); el = 1.25; }
  else if (m == 6) { if (sd > 0.0) { sh = 1.45; el = 0.05; } }
  else if (m == 7) { sh = 1.25; up = -0.10; el = 1.75; lean = 0.08 + 0.05 * sin(w * 3.0); }
  else if (m == 8) { sh = 0.75 + 0.22 * sin(w * 4.0 + sd * 1.4); el = 0.95 + 0.2 * sin(w * 3.1); lean = 0.10; nod = -0.25; }
  else if (m == 9) { sh = 0.45; el = 1.25; }
  else if (m == 10) { if (sd > 0.0) { sh = 0.55; el = 1.75; } nod = -0.38; }
  else if (m == 11) { // pitch: wind up, stride, release
    float c = clamp(doing.z, 0.0, 1.0), k = smoothstep(0.0, 0.45, c), r = smoothstep(0.55, 0.78, c);
    if (sd > 0.0) { sh = mix(0.6, -1.0, k) + r * 3.6; up = mix(0.1, 1.2, k) - 0.7 * r; el = mix(1.4, 1.2, k) - r; hip = -0.45 * r; knee = -0.3 * r; } else { sh = mix(0.6, 1.5, k) - 1.0 * r; el = 1.2 - 0.9 * k; hip = 1.35 * k * (1.0 - r) + 0.55 * r; knee = -1.5 * k * (1.0 - r) - 0.35 * r; }
    lean = -0.16 * k + 0.6 * r; bob = -0.10 * r; turn = -0.7 * k + 0.9 * r;
  } else if (m == 12) { // bat: load, swing
    float c = clamp(doing.z, 0.0, 1.0); turn = 1.35 - 2.5 * smoothstep(0.0, 1.0, c); sh = 1.15; up = sd > 0.0 ? 0.1 : -0.25; el = sd > 0.0 ? 1.1 - c * 0.8 : 0.55; hip = 0.22 * sd; knee = -0.35; bob = -0.05;
  } else if (m == 13) { lean = -0.05; sh = 0.30 + 0.02 * sin(w * 1.1); up = 0.02; el = 1.32 + 0.14 * sd; over = 1.2; hip = sd > 0.0 ? 0.2 : 0.0; nod = 0.05 * sin(w * 0.37); } // arms crossed
  else if (m == 14) { float b = sin(w * 6.0); sh = 0.9 + 0.7 * sin(w * 6.0 + sd * 1.57); el = 1.2; up = 0.25; hip = 0.12 * b * sd; knee = -0.25 - 0.2 * b * sd; bob = -0.05 + 0.04 * abs(b); turn = 0.25 * sin(w * 3.0); }
  else if (m == 15) { hip = 1.75; knee = -2.2; bob = -0.38; lean = 0.35; sh = 0.95; el = 0.6; }
  else if (m == ${MODES.indexOf('toss')}) { // underhand throw: draw back, swing through low, settle. Speed is the progress from 0 to 1.
    float c = clamp(doing.z, 0.0, 1.0), k = smoothstep(0.0, 0.48, c), r = smoothstep(0.50, 0.70, c), e = smoothstep(0.82, 1.0, c);
    if (sd > 0.0) { sh = mix(mix(mix(0.55, -0.95, k), 1.45, r), 0.15, e); el = mix(0.75, 0.05, k); hip = -0.22 * r * (1.0 - e); } else { sh = 0.12 - 0.3 * r * (1.0 - e); hip = 0.36 * r * (1.0 - e); knee = -0.22 * r * (1.0 - e); }
    lean = 0.06 + 0.20 * r * (1.0 - e); nod = -0.08;
  }
  else { sh += 0.03 * sin(w * 1.1); lean = 0.012 * sin(w * 0.7); nod = 0.06 * sin(w * 0.37 + 2.0); turn = 0.10 * sin(w * 0.23); }
  if (L == 8 || L == 9) rotF(vec3(0.0, 0.48, pv.z), knee);
  if (L >= 6) rotF(vec3(0.0, 0.88, 0.075 * sd), hip);
  if (L == 4 || L == 5) {
    vec3 e = vec3(0.0, 1.12, 0.22 * sd);
    rotF(e, el);
    if (over > 0.0) { float c = cos(over), s = sin(over) * sd; vec3 d = pv - e; pv = e + vec3(d.x * c + d.z * s, d.y, d.z * c - d.x * s); nv = vec3(nv.x * c + nv.z * s, nv.y, nv.z * c - nv.x * s); } // the forearm across the chest
  }
  if (L >= 2 && L <= 5) { rotF(vec3(0.0, 1.385, 0.2 * sd), sh); rotS(vec3(0.0, 1.385, 0.2 * sd), -up * sd); }
  if (L == 1) rotF(vec3(0.0, 1.5, 0.0), nod);
  if (L < 6) { rotF(vec3(0.0, 0.88, 0.0), -lean); float c = cos(turn), s = sin(turn); pv = vec3(pv.x * c + pv.z * s, pv.y, -pv.x * s + pv.z * c); nv = vec3(nv.x * c + nv.z * s, nv.y, -nv.x * s + nv.z * c); }
  pv.y += bob;
  int o = int(opt + 0.5), b = int(cAcc.w + 0.5);
  if (o != 0 && (o & b) == 0) pv = vec3(0.0, 1.0, 0.0);
  pv *= doing.w;
  float yw = at.w + 1.5707963, c = cos(yw), s = sin(yw);
  pv = vec3(pv.x * c + pv.z * s, pv.y, -pv.x * s + pv.z * c) + at.xyz; nv = vec3(nv.x * c + nv.z * s, nv.y, -nv.x * s + nv.z * c);
}
`;

let shared: { near: THREE.InstancedBufferGeometry; far: THREE.InstancedBufferGeometry; mat: THREE.Material; depth: THREE.Material } | null = null;
function parts() {
  if (shared) return shared;
  const mat = lambert({
    name: 'people',
    vHead: `attribute vec4 pcol;\nvarying vec3 vCol;\n${HEAD}`,
    vNormal: 'pv = position; nv = normal; person(uTime);\nvec3 objectNormal = nv;',
    vBegin: `transformed = pv;
      int k = int(pcol.a * 255.0 + 0.5);
      vCol = k == ${SKIN} ? cSkin : k == ${TOP} ? cTop : k == ${LOW} ? cLow : k == ${HAIR} ? cHair : k == ${ACC} ? cAcc.rgb : pow(pcol.rgb, vec3(2.2));`,
    fHead: 'varying vec3 vCol;',
    color: 'diffuseColor.rgb = weathered(vCol, n, w, 0.25);',
  });
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.customProgramCacheKey = () => 'people-depth';
  depth.onBeforeCompile = (s) => { s.uniforms.uTime = U.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime;\n${HEAD}`).replace('#include <begin_vertex>', 'pv = position; nv = vec3(0.0, 1.0, 0.0); person(uTime);\nvec3 transformed = pv;'); };
  return (shared = { near: figure(true), far: figure(false), mat, depth });
}

const FIELDS: [string, number][] = [['at', 4], ['doing', 4], ['cSkin', 3], ['cTop', 3], ['cLow', 3], ['cHair', 3], ['cAcc', 4]];
class Batch {
  readonly mesh: THREE.Mesh;
  private a: Record<string, THREE.InstancedBufferAttribute> = {};
  n = 0;
  constructor(max: number, src: THREE.InstancedBufferGeometry, mat: THREE.Material, depth: THREE.Material, shadow: boolean) {
    const g = new THREE.InstancedBufferGeometry();
    for (const k of ['position', 'normal', 'pcol', 'limb', 'opt']) g.setAttribute(k, src.getAttribute(k));
    g.setIndex(src.getIndex());
    for (const [k, s] of FIELDS) { const b = (this.a[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s)); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.customDepthMaterial = depth;
    this.mesh.castShadow = shadow; this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }
  put(p: Person) {
    const i = this.n++, f = p.folk, A = this.a;
    A.at.setXYZW(i, p.x, p.y, p.z, p.yaw); A.doing.setXYZW(i, MODES.indexOf(p.mode), p.mode === 'walk' ? p.phase + p.stride : p.phase, p.speed, p.scale);
    for (const [k, h] of [['cSkin', f.skin], ['cTop', f.top], ['cLow', f.low], ['cHair', f.hair]] as const) { tint.setHex(h, THREE.SRGBColorSpace); A[k].setXYZ(i, tint.r, tint.g, tint.b); }
    tint.setHex(f.accent, THREE.SRGBColorSpace); A.cAcc.setXYZW(i, tint.r, tint.g, tint.b, f.wear);
  }
  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) for (const [k, s] of FIELDS) { const b = this.a[k]; b.clearUpdateRanges(); b.addUpdateRange(0, this.n * s); b.needsUpdate = true; }
  }
}
const tint = new THREE.Color();

/** A group of simple people drawn together. Detailed ones near the camera, plain ones farther out, none beyond `far`. */
export class People {
  readonly root = new THREE.Group();
  readonly all: Person[] = [];
  private near: Batch; private plain: Batch;
  private then = 0;

  constructor(readonly max: number, private far = 170, private split = 26) {
    const p = parts();
    this.near = new Batch(Math.min(max, 60), p.near, p.mat, p.depth, true);
    this.plain = new Batch(max, p.far, p.mat, p.depth, true);
    this.root.add(this.near.mesh, this.plain.mesh);
  }

  add(p: Partial<Person> & { x: number; y: number; z: number }): Person {
    const q: Person = { yaw: 0, mode: 'stand', speed: 0, scale: 1, folk: p.folk ?? folk(Math.random), phase: Math.random(), stride: 0, ...p };
    this.all.push(q);
    return q;
  }
  remove(p: Person) { const i = this.all.indexOf(p); if (i >= 0) this.all.splice(i, 1); }

  /** Send everyone to the graphics card. Call once per frame with the camera position. */
  update(cam: { x: number; y: number; z: number }) {
    const { near, plain, all } = this, dt = Math.min(0.2, Math.max(0, U.uTime.value - this.then));
    this.then = U.uTime.value;
    near.n = plain.n = 0;
    for (const p of all) {
      if (p.mode === 'walk') p.stride = (p.stride + (dt * p.speed * (4 - 1.1 * THREE.MathUtils.smoothstep(p.speed, 2.2, 3.4))) / 6.2832) % 1;
      if (p.hidden) continue;
      const d = (p.x - cam.x) ** 2 + (p.y - cam.y) ** 2 + (p.z - cam.z) ** 2;
      if (d > this.far * this.far) continue;
      if (d < this.split * this.split && near.n < 60 && near.n < this.max) near.put(p); else if (plain.n < this.max) plain.put(p);
    }
    near.end(); plain.end();
  }

  dispose() { for (const b of [this.near, this.plain]) b.mesh.geometry.dispose(); }
}

const SKINS = [0xf3cfb3, 0xe3ad88, 0xc78a5f, 0x9a6038, 0x704327, 0x4b2c1c], HAIRS = [0x1f1a19, 0x2c1f18, 0x4e3020, 0x7a5232, 0xd8b36a, 0xa5482a, 0xa9a7a3];
const TOPS = [0x24406e, 0xd3243b, 0xf3f1ea, 0x3f8f5b, 0x26282b, 0x9aa0a4, 0x7fc4e6, 0xe0a93b, 0x7d4a7a, 0xcf6d4a, 0x4b6f63, 0x8c98a4], LOWS = [0x3d5a80, 0x2b2d31, 0xb99d6f, 0x55606a, 0x24324a, 0x6b5b4b], COATS = [0x26282b, 0x24406e, 0x5b3a2e, 0x6a6f73, 0x7b2f35, 0x3f5147, 0xc9b38c, 0x1f2a3a];

/** Dusty, so a crowd stays in the background and the player's own bright outfit stands out. */
const dusty = (h: number, k = 0.34) => { const g = [0x8f, 0x8c, 0x84]; return [16, 8, 0].reduce((o, s, i) => o | (Math.round(((h >> s) & 255) * (1 - k) + g[i] * k) << s), 0); };

/** Someone made up, in plain clothes. `cold` puts them in a coat, `fan` in ballpark colours, `rnd` returns 0..1. */
export function folk(rnd: () => number, o: { cold?: boolean; fan?: boolean } = {}): Folk {
  const pick = (a: number[]) => a[Math.floor(rnd() * a.length)], r = rnd();
  let wear = 0;
  if (rnd() < 0.42) wear |= WEAR.longHair;
  if (o.cold) { wear |= WEAR.coat; if (rnd() < 0.55) wear |= WEAR.beanie; } else { if (rnd() < 0.18) wear |= WEAR.cap; if (r < 0.12) wear |= WEAR.skirt; }
  if (rnd() < 0.16) wear |= WEAR.backpack; else if (rnd() < 0.14) wear |= WEAR.bag;
  if (o.fan) wear = (wear & ~WEAR.beanie) | (rnd() < 0.6 ? WEAR.cap : 0);
  return { skin: pick(SKINS), hair: pick(HAIRS), top: dusty(o.cold ? pick(COATS) : o.fan ? pick([0x1d3f8f, 0x1d3f8f, 0xf3f1ea, 0xcc3433]) : pick(TOPS), o.fan ? 0.2 : 0.34), low: dusty(pick(LOWS), 0.2), accent: dusty(o.fan ? 0x1d3f8f : pick(TOPS), 0.25), wear };
}
