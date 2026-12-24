import * as THREE from 'three';
import type { Look } from '../../core/save';
import { pick, SKIN, TOPS } from '../../game/looks';
import { lambert } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Clay, type V } from '../exteriors/clay';
import { cosy } from './light';

const { sin, cos, PI, min, max, hypot } = Math;
/** A right hand, palm down, in metres: x to the fingertips, y up, z to the right, the wrist in the origin. Modelled once like clay, with straight fingers, then bent over sixteen bones.
 *  The same mesh reaches over the table and, 2,500 times as large, over the city. */
interface Finger { at: V; yaw: number; dip: number; l: [number, number, number]; r: [number, number, number, number]; roll: number }
const F: Finger[] = [
  { at: [0.094, 0.001, -0.0300], yaw: 0.16, dip: 0, l: [0.043, 0.026, 0.021], r: [0.0108, 0.0102, 0.0097, 0.0080], roll: 0 }, { at: [0.098, 0.003, -0.0086], yaw: 0.03, dip: 0, l: [0.047, 0.030, 0.022], r: [0.0110, 0.0104, 0.0099, 0.0082], roll: 0 },
  { at: [0.094, 0.001, 0.0134], yaw: -0.11, dip: 0, l: [0.043, 0.028, 0.021], r: [0.0105, 0.0099, 0.0094, 0.0078], roll: 0 }, { at: [0.086, -0.003, 0.0332], yaw: -0.28, dip: 0, l: [0.034, 0.021, 0.018], r: [0.0094, 0.0088, 0.0083, 0.0068], roll: 0 },
  { at: [0.020, -0.008, -0.0250], yaw: 0.72, dip: 0.14, l: [0.047, 0.034, 0.027], r: [0.0155, 0.0128, 0.0116, 0.0088], roll: -0.95 },
];
const FORE = 15, PALM = 16, BONES = 17;
const unitX = (f: Finger): V => [cos(f.yaw) * cos(f.dip), -sin(f.dip), -sin(f.yaw) * cos(f.dip)], along = (f: Finger, u: number): V => { const d = unitX(f); return [f.at[0] + d[0] * u, f.at[1] + d[1] * u, f.at[2] + d[2] * u]; };
/** Frame of a finger as it is modelled: x along it, y its back. */
const frame = (f: Finger, u: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(f.roll, f.yaw, -f.dip, 'YZX')).setPosition(...along(f, u));
const BIND: THREE.Matrix4[] = [...F.flatMap((f) => [frame(f, 0), frame(f, f.l[0]), frame(f, f.l[0] + f.l[1])]), new THREE.Matrix4(), new THREE.Matrix4()], UNDO = BIND.map((m) => m.clone().invert());

/** How a hand is held: for every finger the bend of its three joints and how far it goes to the side, for the thumb the same. */
export type Held = [number, number, number, number][];
export const REST: Held = [[0.34, 0.42, 0.22, 0], [0.42, 0.50, 0.26, 0], [0.50, 0.55, 0.28, 0], [0.55, 0.55, 0.30, 0], [0.10, 0.22, 0.20, 0.0]];
export const REACH: Held = [[0.16, 0.24, 0.12, 0.05], [0.22, 0.28, 0.14, 0], [0.28, 0.34, 0.16, -0.04], [0.34, 0.38, 0.2, -0.10], [-0.02, 0.10, 0.10, 0.10]];
export const PINCH: Held = [[0.68, 0.87, 0.79, 0.02], [0.66, 1.00, 0.86, 0.12], [0.84, 0.90, 0.66, 0.04], [0.86, 0.90, 0.60, 0], [0.37, 0.52, 0.50, 0.19]];
export const LET: Held = [[0.52, 0.60, 0.46, 0.05], [0.52, 0.72, 0.5, 0.02], [0.62, 0.70, 0.46, 0], [0.66, 0.70, 0.44, -0.05], [0.12, 0.28, 0.26, 0.22]];
/** One finger down, the others out of the way. */
export const TIP: Held = [[0.72, 0.16, 0.10, 0], [0.95, 1.15, 0.6, 0], [1.05, 1.25, 0.7, 0], [1.05, 1.2, 0.7, 0], [0.42, 0.55, 0.5, -0.1]];
export const blend = (a: Held, b: Held, k: number): Held => a.map((p, i) => p.map((v, j) => v + (b[i][j] - v) * k) as Held[number]);

const made = new Map<boolean, THREE.BufferGeometry>();
/** The mesh, a little at a time: skin, nails, and an arm in the sleeve somebody wears. */
export function* handmade(long: boolean): Generator<void, THREE.BufferGeometry> {
  const got = made.get(long); if (got) return got;
  const c = new Clay(0.0054, 0.0085), S = new Shape(), bar = (a: V, b: V, r0: number, r1 = r0, k?: number) => c.bar(a, b, r0, r1, k);
  // Bones of the palm, the balls of thumb and little finger, knuckles, and a wrist that is wider than thick.
  for (const f of F.slice(0, 4)) { const [x, y, z] = f.at; bar([0.012, -0.001, z * 0.52], [x - 0.004, y - 0.002, z], 0.0145, 0.0122, 0.014); c.egg([x - 0.002, y + 0.0045, z], [0.012, 0.0085, 0.0092], { k: 0.008 }); }
  c.egg([0.045, -0.009, -0.026], [0.036, 0.0145, 0.0185], { f: [0.85, 0, -0.5], k: 0.012 }); c.egg([0.042, -0.009, 0.0215], [0.038, 0.0125, 0.0150], { k: 0.012 }); c.egg([0.062, -0.002, 0], [0.034, 0.0125, 0.036], { k: 0.012 });
  for (const z of [-0.0115, 0.0115]) bar([long ? -0.056 : -0.075, 0, z * 0.9], [0.012, 0, z * 0.95], 0.0180, 0.0180, 0.010);
  for (const f of F) { const thumb = f === F[4], j = [0, f.l[0], f.l[0] + f.l[1], f.l[0] + f.l[1] + f.l[2] - f.r[3]], p = j.map((u) => along(f, u)); for (let i = 0; i < 3; i++) bar(p[i], p[i + 1], f.r[i], f.r[i + 1], 0.003); for (const i of [1, 2]) c.egg([p[i][0], p[i][1] + 0.0008, p[i][2]], [0.010, f.r[i] * 1.015, f.r[i] * 1.02], { f: unitX(f), k: 0.004 }); const tip = along(f, j[3] - 0.006); c.egg([tip[0], tip[1] - (thumb ? 0 : 0.0012), tip[2]], [0.0115, f.r[3] * 1.05, f.r[3] * 1.12], { f: unitX(f), k: 0.004 }); }
  if (!long) { bar([-0.03, 0, 0], [-0.13, -0.001, 0], 0.0195, 0.0275, 0.012); bar([-0.13, -0.001, 0], [-0.26, -0.004, 0], 0.0275, 0.0385, 0.002); bar([-0.26, -0.004, 0], [-0.41, 0, 0], 0.0385, 0.043, 0.002); }
  yield* c.skin(S, 0xffffff, 0, { deep: 0.62 });
  // Nails: a curved plate on the back of every last joint.
  for (const f of F) { const l = f.l[2], w = f.r[3] * 0.98, m = frame(f, f.l[0] + f.l[1]), v = new THREE.Vector3(), at = (i: number, k: number): V => { const a = (i / 4 - 0.5) * 1.5, u = l * (0.30 + 0.52 * k) - (k > 0.8 ? 0.0011 * (Math.abs(i - 2) ** 1.5) : 0), r = w * (1.42 - 0.24 * k * k); v.set(u, cos(a) * r - (k < 0.1 ? 0.0012 : 0), sin(a) * r).applyMatrix4(m); return [v.x, v.y, v.z]; }; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) S.quad(at(i, k / 4), at(i + 1, k / 4), at(i + 1, (k + 1) / 4), at(i, (k + 1) / 4), 0xffffff, 1, false); }
  // The sleeve: long ones end at the wrist in a ribbed cuff, short ones far up the arm.
  const N = 22, x0 = long ? -0.034 : -0.37, ring: [number, number, number][] = long ? [[-0.02, 0.0245, 3], [0, 0.0318, 3], [-0.003, 0.0350, 3], [-0.036, 0.0368, 3], [-0.040, 0.0405, 2], [-0.075, 0.0450, 2], [-0.12, 0.0455, 2], [-0.17, 0.0500, 2], [-0.23, 0.0510, 2], [-0.30, 0.0560, 2], [-0.38, 0.0570, 2], [-0.48, 0.0630, 2], [-0.62, 0.0680, 2]] : [[-0.02, 0.036, 3], [0, 0.049, 3], [-0.004, 0.054, 3], [-0.022, 0.055, 3], [-0.024, 0.0555, 2], [-0.08, 0.060, 2], [-0.16, 0.064, 2], [-0.25, 0.069, 2]];
  const pt = (i: number, j: number): V => { const [u, r] = ring[j], a = (i / N) * 2 * PI, fold = ring[j][2] === 2 ? 0.0022 * sin(a * 3 + j * 1.9) + 0.0016 * sin(a * 5 - j * 2.3) : 0; return [x0 + u + (ring[j][2] === 2 ? 0.004 * sin(a * 2 + j) : 0), cos(a) * (r * 0.9 + fold) - 0.002, sin(a) * (r * 1.04 + fold)]; };
  { const n0 = S.v; for (let j = 0; j < ring.length; j++) for (let i = 0; i <= N; i++) { const p = pt(i, j), q = pt(i + 1, j), o = pt(i, min(ring.length - 1, j + 1)), w = pt(i, max(0, j - 1)), e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], d = [w[0] - o[0], w[1] - o[1], w[2] - o[2]], n = [e[1] * d[2] - e[2] * d[1], e[2] * d[0] - e[0] * d[2], e[0] * d[1] - e[1] * d[0]], k = (hypot(n[0], n[1], n[2]) || 1) * (n[1] * p[1] + n[2] * p[2] < 0 ? -1 : 1); S.put(p[0], p[1], p[2], j > 1 ? n[0] / k : 0.9, n[1] / k, n[2] / k, 0xffffff, ring[j][2]); }
    for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < N; i++) { const a = n0 + j * (N + 1) + i; S.idx.push(a, a + N + 2, a + 1, a, a + N + 1, a + N + 2); } }
  yield;
  const G = S.done(), n = G.pos.length / 3, bone = new Uint8Array(n * 4), pad = new Float32Array(n * 3), ss = (a: number, b: number, x: number) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (let v = 0; v < n; v++) {
    const x = G.pos[v * 3], y = G.pos[v * 3 + 1], z = G.pos[v * 3 + 2], kind = G.col[v * 4 + 3]; let a = PALM, b = PALM, w = 0;
    if (kind >= 2) a = b = FORE; else if (x < 0.018) { a = PALM; b = FORE; w = long ? ss(0.012, -0.040, x) : ss(0.018, -0.066, x); } else {
      let best = 1e9, k = -1, u = 0;
      F.forEach((f, i) => { const d = unitX(f), px = x - f.at[0], py = y - f.at[1], pz = z - f.at[2], t = px * d[0] + py * d[1] + pz * d[2], L = f.l[0] + f.l[1] + f.l[2], q = max(-0.004, min(L, t)), e = hypot(px - d[0] * q, py - d[1] * q, pz - d[2] * q) - f.r[t < f.l[0] ? 0 : 1]; if (e < best) { best = e; k = i; u = t; } });
      const f = F[k], o = k * 3, z0 = k === 4 ? 0.022 : 0.010;
      if (u > -z0 && best < 0.012) { if (u < z0) { a = PALM; b = o; w = ss(-z0, z0, u) * (1 - ss(0.002, 0.012, best)); } else if (u < f.l[0] + 0.007) { a = o; b = o + 1; w = ss(f.l[0] - 0.007, f.l[0] + 0.007, u); } else { a = o + 1; b = o + 2; const m = f.l[0] + f.l[1]; w = ss(m - 0.006, m + 0.006, u); }
        const m = f.l[0] + f.l[1], q = new THREE.Vector3(x, y, z).applyMatrix4(UNDO[o + 2]); if (u > m - 0.004 && kind === 0) { pad[v * 3] = q.x - f.l[2] * 0.52; pad[v * 3 + 1] = q.z; pad[v * 3 + 2] = max(0, min(1, -q.y / f.r[3] * 1.6 + 0.2)); } }
    }
    bone[v * 4] = a; bone[v * 4 + 1] = b; bone[v * 4 + 2] = round255(w); bone[v * 4 + 3] = kind;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(G.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(G.nrm, 4, true)); g.setAttribute('pcol', new THREE.BufferAttribute(G.col, 4, true)); g.setAttribute('bone', new THREE.BufferAttribute(bone, 4)); g.setAttribute('pad', new THREE.BufferAttribute(pad, 3)); g.setIndex(new THREE.BufferAttribute(G.idx, 1));
  g.userData.shared = true; made.set(long, g); return g;
}
const round255 = (w: number) => Math.round(min(1, max(0, w)) * 255);

const BEND = /* glsl */ `uniform mat4 uB[${BONES}]; attribute vec4 pcol, bone; attribute vec3 pad; varying vec3 vPad, vRest; varying vec2 vSk;`;
const BENT = (p: string, n: string) => /* glsl */ `{ mat4 A = uB[int(bone.x + 0.5)], B = uB[int(bone.y + 0.5)]; float w = bone.z / 255.0; vec4 r = vec4(position, 1.0); ${p} = mix((A * r).xyz, (B * r).xyz, w); ${n} = normalize(mix(mat3(A) * normal, mat3(B) * normal, w)); vSk = vec2(pcol.r, bone.w); vPad = pad; vRest = position; }`;
/** Skin with the lines of a palm and the print of every finger, nails, wool. */
const LOOKS = /* glsl */ `uniform vec3 uSkin, uSleeve; varying vec3 vPad, vRest; varying vec2 vSk;
float crease(float d, float a, float b, float x) { return smoothstep(0.0017, 0.0004, abs(d)) * smoothstep(a - 0.004, a + 0.004, x) * smoothstep(b + 0.004, b - 0.004, x); }
vec3 handColor(out float shine) {
  shine = 0.0; float open = vSk.x;
  if (vSk.y > 1.5) { vec3 c = uSleeve * (0.55 + 0.45 * open); vec2 q = vec2(atan(vRest.z, vRest.y) * (vSk.y > 2.5 ? 26.0 : 0.0), vRest.x * 420.0); float px = max(fwidth(q.x), 1e-4), py = fwidth(q.y); if (vSk.y > 2.5) c *= mix(0.80 + 0.26 * abs(sin(q.x)), 0.93, smoothstep(0.8, 2.0, px)); c *= mix(0.94 + 0.08 * sin(q.y) * sin(atan(vRest.z, vRest.y) * 70.0), 1.0, smoothstep(0.6, 1.8, py)); return c; }
  vec3 c = uSkin;
  // Warmer where the blood is near: tips, knuckles, the ball of the thumb.
  c = mix(c, c * vec3(1.05, 0.78, 0.70), 0.42 * smoothstep(0.6, 1.0, vPad.z) + 0.22 * (1.0 - smoothstep(0.0, 0.014, abs(vRest.x - 0.094))) * step(0.0, vRest.y));
  c *= mix(vec3(0.60, 0.42, 0.36), vec3(1.0), smoothstep(0.25, 1.0, open));
  if (vSk.y > 0.5) { shine = 0.5; return mix(uSkin, vec3(0.93, 0.74, 0.68), 0.38); }
  if (vRest.y < 0.0 && vRest.x < 0.094) { vec2 p = vRest.xz; float h = p.y - 0.01, u = p.x - 0.025, l = max(max(crease(p.x - (0.081 - 0.22 * h + 1.5 * h * h), -0.016, 0.040, p.y), crease(p.x - (0.063 - 0.25 * p.y - 3.0 * p.y * p.y), -0.034, 0.030, p.y)), crease(p.y + 0.010 + 14.0 * u * u, 0.010, 0.066, p.x)); c *= 1.0 - 0.34 * l * smoothstep(0.0, -0.006, vRest.y); }
  if (vPad.z > 0.35) { float r = length(vPad.xy * vec2(0.8, 1.15) + vec2(0.0016, 0.0)) / 0.00115 + 0.35 * sin(vPad.y * 900.0), w = fwidth(r); c *= 1.0 - 0.20 * mix(smoothstep(0.35, 0.65, abs(fract(r) - 0.5) * 2.0), 0.5, smoothstep(0.35, 0.9, w)) * smoothstep(0.35, 0.7, vPad.z); }
  return c;
}`;
/** A bare arm is gone before its short sleeve would show an open end. */
export const SKY_FADE = { value: new THREE.Vector2(620, 1060) }, BARE = { value: new THREE.Vector2(430, 780) };

/** Heights between which the arm gets lost in the sky. */
/** The arm that reaches over the table, and the one that hangs over the city. */
export class Hand {
  readonly small: THREE.Mesh; readonly big: THREE.Mesh;
  private uB = { value: BIND.map(() => new THREE.Matrix4()) }; private uSkin = { value: new THREE.Color() }; private uSleeve = { value: new THREE.Color() };
  /** Same bones for both, but the big one can lag behind: it has its own. */
  private uC = { value: BIND.map(() => new THREE.Matrix4()) };
  held: Held = REST;
  /** Lamplight of its own on the big one, for a place where the city lies in the dark. */
  readonly lamp = { value: 0 };
  constructor(geo: THREE.BufferGeometry, l: Look, sleeve?: number) {
    const fade = sleeve !== undefined || pick(TOPS, l.top).sleeves === 'long' ? SKY_FADE : BARE;
    this.uSkin.value.setHex(pick(SKIN, l.skin).color, THREE.SRGBColorSpace); this.uSleeve.value.setHex(sleeve ?? pick(TOPS, l.top).color, THREE.SRGBColorSpace);
    const uniforms = { uSkin: this.uSkin, uSleeve: this.uSleeve };
    this.small = new THREE.Mesh(geo, cosy('hand', { uniforms: { ...uniforms, uB: this.uB }, vHead: BEND, vertex: BENT('P', 'N'), fHead: LOOKS, color: 'c = handColor(gloss) * 1.22; float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0); glow = c * rim * 0.12; gloss *= 0.6;' }));
    const m = lambert({ name: 'bighand', uniforms: { ...uniforms, uB: this.uC, uSkyFade: fade, uLamp: this.lamp }, vHead: BEND, vNormal: `vec3 pv, nv; ${BENT('pv', 'nv')}\nvec3 objectNormal = nv;`, vBegin: 'transformed = pv;', fHead: `${LOOKS}\nuniform vec2 uSkyFade; uniform float uLamp;`,
      // By night the lamps of the city light it from below.
      color: 'float shine; vec3 c = handColor(shine); diffuseColor.rgb = mix(c, vec3(dot(c, vec3(0.3, 0.6, 0.1))), 0.16); float under = max(0.0, 0.35 - n.y); glow = c * (vec3(1.0, 0.60, 0.30) * 0.085 * under + vec3(0.30, 0.42, 0.75) * 0.05 * (0.5 + 0.5 * n.y)) * uNight + shine * 0.10 * skyAt(reflect(-V, n)) + c * uLamp * (0.62 + 0.38 * n.y);', glow: '' }, { transparent: true });
    const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('gl_FragColor.rgb = fogged(gl_FragColor.rgb, vWP);', '{ vec3 f = fogged(gl_FragColor.rgb, vWP); gl_FragColor.rgb = mix(gl_FragColor.rgb, f, 0.42); gl_FragColor.a = 1.0 - smoothstep(uSkyFade.x, uSkyFade.y, vWP.y); }'); };
    m.userData.own = true; this.big = new THREE.Mesh(geo, m);
    for (const o of [this.small, this.big]) { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; }
    this.bend(this.held);
  }
  /** Bend the fingers, and turn the forearm (`arm`, against the hand). `which` 1 is the small one, 2 the big one, 3 both. */
  bend(h: Held, arm?: THREE.Matrix4, which = 3) {
    this.held = h;
    F.forEach((f, i) => {
      M.copy(BIND[i * 3]);
      for (let j = 0; j < 3; j++) { if (j) M.multiply(T.makeTranslation(f.l[j - 1], 0, 0)); if (!j) M.multiply(T.makeRotationY(h[i][3])); M.multiply(T.makeRotationZ(-h[i][j])); X.multiplyMatrices(M, UNDO[i * 3 + j]); if (which & 1) this.uB.value[i * 3 + j].copy(X); if (which & 2) this.uC.value[i * 3 + j].copy(X); }
    });
    if (arm) { if (which & 1) this.uB.value[FORE].copy(arm); if (which & 2) this.uC.value[FORE].copy(arm); }
  }
  /** Tip of a finger in the frame of the hand, for the small one. */
  tip(i: number, out = new THREE.Vector3()) { return out.set(...along(F[i], F[i].l[0] + F[i].l[1] + F[i].l[2] - 0.004)).applyMatrix4(this.uB.value[i * 3 + 2]); }
  dispose() { (this.small.material as THREE.Material).dispose(); (this.big.material as THREE.Material).dispose(); }
}
const M = new THREE.Matrix4(), T = new THREE.Matrix4(), X = new THREE.Matrix4();
