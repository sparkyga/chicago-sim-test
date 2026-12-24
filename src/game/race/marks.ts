import * as THREE from 'three';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import { DISPLAY, M, PROP, paint, panel, solid, star } from '../art';
import { free } from '../sites';
import type { Line } from '../race';
import { Trail } from './trail';

/** Red cones stay on the right, green cans on the left, on every course: the shape says it as well as the colour. */
export const RED = 0xe0281c, GREEN = 0x12934c, GOLD = 0xffc83a;
const WHITE = 0xf6f3ea;

/** Inflatable marks, a good deal taller than a harbor buoy, or a boat at speed would see them too late. */
function can() {
  const S = new Shape();
  S.cyl(0, 0, -0.7, 0.05, 0.5, 0.7, 14, 0x2b3236); S.tube([[0, 0.02, 0], [0, 0.35, 0], [0, 1.75, 0], [0, 1.98, 0], [0, 2.06, 0]], [0.7, 0.68, 0.64, 0.5, 0.2], 16, GREEN, M.GLOSS); S.tube([[0, 0.95, 0], [0, 1.4, 0]], [0.682, 0.668], 16, WHITE, M.GLOSS, false);
  S.tube([[0, 2.04, 0], [0, 2.3, 0]], [0.03, 0.03], 6, 0x3a4045); S.ball(0, 2.38, 0, 0.14, 0.14, 0.14, 10, 0x59ff9a, M.SIGN);
  return S;
}
function cone() {
  const S = new Shape();
  S.cyl(0, 0, -0.7, 0.05, 0.5, 0.8, 14, 0x2b3236); S.tube([[0, 0.02, 0], [0, 0.3, 0], [0, 2.1, 0], [0, 2.24, 0]], [0.82, 0.76, 0.17, 0.06], 16, RED, M.GLOSS); S.tube([[0, 0.95, 0], [0, 1.4, 0]], [0.565, 0.415], 16, WHITE, M.GLOSS, false);
  S.tube([[0, 2.2, 0], [0, 2.34, 0]], [0.03, 0.03], 6, 0x3a4045); S.ball(0, 2.42, 0, 0.14, 0.14, 0.14, 10, 0xff6a50, M.SIGN);
  return S;
}
/** For the air: striped cones on a float, as high as one has to fly. */
export function pylon(h: number, color: number) {
  const S = new Shape(), n = 7, r = (k: number) => 1.9 * (1 - k) + 0.25;
  S.cyl(0, 0, -0.5, 0.5, 2.6, 2.4, 16, 0x2b3236);
  for (let i = 0; i < n; i++) S.tube([[0, 0.5 + ((h - 0.5) * i) / n, 0], [0, 0.5 + ((h - 0.5) * (i + 1)) / n, 0]], [r(i / n), r((i + 1) / n)], 14, i % 2 ? WHITE : color, M.SHOW, i === n - 1);
  S.ball(0, h + 0.2, 0, 0.3, 0.3, 0.3, 10, color === GREEN ? 0x59ff9a : color === RED ? 0xff6a50 : color, M.SIGN);
  return S;
}
function hoop(r: number) { const S = new Shape(), n = 40; S.tube(Array.from({ length: n + 1 }, (_, i) => [0, Math.sin((i / n) * 6.28319) * r, Math.cos((i / n) * 6.28319) * r]), Array(n + 1).fill(Math.max(0.24, r * 0.045)), 9, GOLD, M.LIT, false); return S; }

/** An air-filled arch over the finish, with the name on it. +x is the way through. */
function arch(half: number, h: number, name: string, small: string, big = 1) {
  const g = new THREE.Group(), S = new Shape(), r = 0.52 * big, p: number[][] = [], bend = 2.2 * big, gloss = big > 1 ? M.SHOW : M.GLOSS;
  p.push([0, -0.3, -half]); p.push([0, h - bend, -half]);
  for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; p.push([0, h - bend + Math.sin(a) * bend, -half + bend - Math.cos(a) * bend]); }
  for (let i = 6; i >= 0; i--) { const a = (i / 6) * Math.PI / 2; p.push([0, h - bend + Math.sin(a) * bend, half - bend + Math.cos(a) * bend]); }
  p.push([0, -0.3, half]);
  S.tube(p, p.map(() => r), 12, WHITE, gloss);
  for (const s of [1, -1]) {
    S.tube([[-1.5 * big, 0.05, s * half], [1.5 * big, 0.05, s * half]], [0.42 * big, 0.42 * big], 12, 0xf2c230, gloss);
    for (let y = 1.2 * big; y < h - bend - big; y += big > 1 ? 4.4 : 1.1) if (big > 1 || y < 3) S.tube([[0, y, s * half], [0, y + 0.55 * big, s * half]], [r + 0.012 * big, r + 0.012 * big], 14, big > 1 ? RED : 0x8fcbe8, gloss, false);
    S.ball(0, h + r + 0.1, s * (half - bend), 0.13, 0.13, 0.13, 8, 0xffe08a, M.SIGN);
  }
  g.add(solid(S));
  const w = Math.min(half * 2 - 2 * bend, 12 * big), t = paint(1024, 176, (c, W, H) => {
    c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#8fcbe8'; c.fillRect(0, 0, W, 20); c.fillRect(0, H - 20, W, 20);
    star(c, 74, H / 2, 46); star(c, W - 74, H / 2, 46);
    c.fillStyle = '#17252f'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let f = small ? 82 : 104; c.font = `850 ${f}px ${DISPLAY}`; f *= Math.min(1, (W - 300) / c.measureText(name).width); c.font = `850 ${f}px ${DISPLAY}`; c.fillText(name, W / 2, small ? 68 : 92);
    if (small) { c.font = `800 34px ${DISPLAY}`; c.fillStyle = '#c4202c'; c.fillText(small, W / 2, 132); }
  });
  for (const s of [1, -1]) { const q = panel(t, w, (w * 176) / 1024, 0.35); q.position.set(s * 0.1 * big, h - r - (w * 176) / 2048 - 0.1, 0); if (s < 0) q.rotation.y = Math.PI; g.add(q); }
  return g;
}

/** A cloth between the tops of two pylons, for a finish without an arch. */
function cloth(half: number, name: string) {
  const w = half * 2 - 1.2, h = Math.min(3.4, w / 6), t = paint(1024, Math.round((1024 * h) / w), (c, W, H) => {
    const q = H / 6; for (let i = 0; i * q < W; i++) for (const y of [0, 1, 4, 5]) { c.fillStyle = (i + y) % 2 ? '#f7f5ee' : '#1d2124'; c.fillRect(i * q, y * q, q + 1, q + 1); }
    c.fillStyle = '#c4202c'; c.fillRect(0, q * 1.6, W, H - q * 3.2); c.fillStyle = '#f7f5ee'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `850 ${q * 2.6}px ${DISPLAY}`; c.fillText(name, W / 2, H / 2 + q * 0.12);
  }), g = new THREE.Group();
  for (const s of [1, -1]) { const p = panel(t, w, h, 0.35); p.position.x = s * 0.03; if (s < 0) p.rotation.y = Math.PI; g.add(p); }
  return g;
}

/** For land: striped poles left and right and a chequered line that follows the ground between them. */
function stripe(W: World, l: Line) {
  const S = new Shape(), at = (k: number, f: number) => { const x = l.x + l.rx * k + l.nx * f, z = l.z + l.rz * k + l.nz * f; return [x, W.floor(x, z, W.surface(x, z).y + 1.5).y + 0.045, z]; }, n = Math.max(2, Math.round((l.b - l.a) / 0.7)), w = (l.b - l.a) / n;
  for (let i = 0; i < n; i++) for (const f of [0, 1]) { const u = l.a + i * w, q = [at(u, f * 0.7 - 0.7), at(u + w, f * 0.7 - 0.7), at(u + w, f * 0.7), at(u, f * 0.7)]; S.quad(q[0], q[1], q[2], q[3], (i + f) % 2 ? WHITE : 0x1d2124); }
  for (const [k, c] of [[l.a - 0.3, GREEN], [l.b + 0.3, RED]] as const) {
    const [x, y, z] = at(k, 0);
    S.cyl(x, z, y - 0.02, y + 0.1, 0.26, 0.24, 12, 0x2b3236);
    for (let i = 0; i < 6; i++) S.tube([[x, y + 0.1 + i * 0.42, z], [x, y + 0.52 + i * 0.42, z]], [0.07, 0.07], 8, i % 2 ? WHITE : c, M.GLOSS, false);
    S.ball(x, y + 2.68, z, 0.13, 0.13, 0.13, 10, k < 0 ? 0x59ff9a : 0xff6a50, M.SIGN);
  }
  return solid(S);
}

/** Points sideways toward +z, seen from both ends of x. */
function pointer(color: number) {
  const S = new Shape(), t = 0.08, o = [[-1, 0.24], [0.1, 0.24], [0.1, 0.62], [1.05, 0], [0.1, -0.62], [0.1, -0.24], [-1, -0.24]], p = ([z, y]: number[], x: number) => [x, y, z];
  for (const s of [1, -1]) { const f = (...k: number[]) => { const q = k.map((i) => p(o[i], s * t)); if (s > 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], color, M.LIT); }; f(0, 1, 5, 6); f(2, 3, 3, 4); }
  for (let i = 0; i < o.length; i++) S.quad(p(o[i], t), p(o[(i + 1) % o.length], t), p(o[(i + 1) % o.length], -t), p(o[i], -t), 0xffffff, M.LIT, true);
  return S;
}
/** For the air: two arrowheads one behind the other, pointing along +x and lying at a slant so that they show from behind. */
function chevrons() {
  const S = new Shape();
  for (const x of [-0.85, 0.35]) for (const s of [1, -1]) { const a = [x, 0, s * 1.15], b = [x + 0.95, 0.32, 0], c = [x + 0.38, 0.32, 0], d = [x - 0.57, 0, s * 1.15]; S.quad(a, b, c, d, GOLD, M.LIT, true); }
  return S;
}

/** Up to six upright beams of light in one draw, turned toward the eye. */
export class Beams {
  readonly mesh: THREE.Mesh;
  private at = new THREE.InstancedBufferAttribute(new Float32Array(24), 4); private col = new THREE.InstancedBufferAttribute(new Float32Array(24), 4);
  private g = new THREE.InstancedBufferGeometry(); private n = 0;
  constructor() {
    const g = this.g;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('at', this.at); g.setAttribute('col', this.col);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uNight: U.uNight }, // by day they are solid colour, or a bright sky would swallow them
      vertexShader: `attribute vec4 at, col; varying vec2 q; varying vec4 c; void main() { q = position.xy; vec3 d = cameraPosition - at.xyz; float l = length(d.xz); vec2 s = vec2(d.z, -d.x) / max(l, 0.01);
        c = col; c.a *= smoothstep(4.0, 16.0, l); float w = max(0.42, l * 0.0095); vec3 p = at.xyz + vec3(s.x, 0.0, s.y) * position.x * w + vec3(0.0, position.y * at.w * (1.0 + l * 0.004), 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uTime, uNight; varying vec2 q; varying vec4 c; void main() { float x = abs(q.x), a = (1.0 - smoothstep(mix(0.45, 0.0, uNight), 1.0, x)) * pow(1.0 - q.y, mix(0.75, 1.3, uNight)) * c.a * (0.86 + 0.14 * sin(q.y * 26.0 - uTime * 7.0)); if (a < 0.01) discard; gl_FragColor = vec4(mix(c.rgb, vec3(1.0), smoothstep(0.35, 0.0, x) * 0.35 * uNight), a);
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 14;
  }
  clear() { this.n = 0; }
  add(x: number, y: number, z: number, h: number, color: THREE.Color, a: number) { if (this.n > 5) return; this.at.setXYZW(this.n, x, y, z, h); this.col.setXYZW(this.n++, color.r, color.g, color.b, a); }
  done() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; this.at.needsUpdate = this.col.needsUpdate = true; }
  dispose() { this.g.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

/** Curtains of light that stand in the openings: from one mark to the other, or from a single buoy to the side it is passed on, with arrows that run
 *  that way. They grow with the distance and get out of the way close by. One that has been driven through goes up in a flash. */
class Curtains {
  readonly mesh: THREE.Mesh;
  private a = new THREE.InstancedBufferAttribute(new Float32Array(16), 4); private b = new THREE.InstancedBufferAttribute(new Float32Array(16), 4); private col = new THREE.InstancedBufferAttribute(new Float32Array(16), 4);
  private g = new THREE.InstancedBufferGeometry(); private n = 0;
  constructor() {
    const g = this.g;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', this.a); g.setAttribute('b', this.b); g.setAttribute('col', this.col);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uNight: U.uNight },
      // a: one end and the height. b: the other end (x, z), 1 for a single buoy, 0 to 1 for a flash.
      vertexShader: `attribute vec4 a, b, col; varying vec3 q; varying vec4 c; varying vec2 k; void main() { vec3 p = vec3(mix(a.x, b.x, position.x), a.y + position.y * a.w, mix(a.z, b.y, position.x)); float len = distance(a.xz, b.xy); vec2 n = vec2(b.y - a.z, a.x - b.x) / max(len, 0.01);
        q = vec3(position.x * len, position.y, len); c = col; c.a *= mix(smoothstep(2.0, 20.0, abs(dot(cameraPosition.xz - a.xz, n))), 1.0, step(0.001, b.w)); k = b.zw; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uTime, uNight; varying vec3 q; varying vec4 c; varying vec2 k; void main() {
        float y = q.y, a = 0.62 * pow(1.0 - y, 1.7) + 0.55 * smoothstep(0.11, 0.05, y);
        if (k.x > 0.5) { float u = q.x * 0.42 + abs(y - 0.30) * 1.5 - uTime * 1.5, v = abs(fract(u) - 0.5) * 2.0; a = (a * 0.55 + 0.75 * smoothstep(0.52, 0.62, v) * smoothstep(0.62, 0.5, y)) * smoothstep(1.0, 0.25, q.x / q.z); }
        else a *= 0.8 + 0.2 * smoothstep(0.3, 1.0, sin(q.x * 0.9 + y * 5.0 - uTime * 3.0));
        a = mix(a, pow(1.0 - y, 2.0) * (1.0 - k.y) * (1.0 - k.y), step(0.001, k.y)) * c.a * mix(1.0, 0.72, uNight); if (a < 0.01) discard; gl_FragColor = vec4(c.rgb, a);
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 12;
  }
  clear() { this.n = 0; }
  add(x0: number, y: number, z0: number, x1: number, z1: number, h: number, single: boolean, color: THREE.Color, alpha: number, flash = 0) { const i = this.n; if (i > 3) return; this.n++; this.a.setXYZW(i, x0, y, z0, h); this.b.setXYZW(i, x1, z1, single ? 1 : 0, flash); this.col.setXYZW(i, color.r, color.g, color.b, alpha); }
  done() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; this.a.needsUpdate = this.b.needsUpdate = this.col.needsUpdate = true; }
  dispose() { this.g.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

/** Soft halos around the lamps after dark. They blink one after another, along the course. */
class Halos {
  readonly points: THREE.Points;
  private u = { uTime: U.uTime, uNight: U.uNight, uNow: { value: 0 }, uH: { value: 800 } };
  /** Positions, colors, the gate each belongs to, and how much later it blinks than the gate. */
  constructor(p: number[], c: number[], i: number[], f: number[]) {
    const g = new THREE.BufferGeometry(); g.setAttribute('f', new THREE.Float32BufferAttribute(f, 1));
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('col', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('i', new THREE.Float32BufferAttribute(i, 1));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: `attribute vec3 col; attribute float i, f; uniform float uTime, uNight, uNow, uH; varying vec3 c; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; float d = max(1.0, -p.z), k = pow(max(0.0, sin((uTime * 0.55 - i * 0.09 - f) * 6.28318)), 6.0), on = i < uNow - 0.5 ? (f > 0.0 ? 0.0 : 0.25) : i > uNow + 0.5 && f > 0.0 ? 0.45 : 1.0;
        c = col * uNight * on * (0.45 + 0.9 * k); gl_PointSize = clamp(uH * projectionMatrix[1][1] * 1.5 / d, 7.0, 90.0); }`,
      fragmentShader: `varying vec3 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, a = pow(max(0.0, 1.0 - d), 2.2); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        gl_FragColor.rgb *= a; // after that line, or the rim would be a hard edge
      }`,
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 13;
  }
  update(next: number, h: number) { this.points.visible = U.uNight.value > 0.05; this.u.uNow.value = next; this.u.uH.value = h; }
  dispose() { this.points.geometry.dispose(); (this.points.material as THREE.Material).dispose(); }
}

interface Post { x: number; z: number; y: number; /** Height of its lamp. */ h: number; side: 1 | -1; gate: number; tip: number; tx: number; tz: number; flat: boolean }
/** Pylons are as high as one may fly between them. */
const tall = (l: Line) => Math.round(Math.min(30, l.hi));
const C_WARM = new THREE.Color(0xffc46a), C_RED = new THREE.Color(0xff5a40), C_GREEN = new THREE.Color(0x35e07e), C_GOLD = new THREE.Color(0xffc83a), DAY_RED = new THREE.Color(0xf0220f), DAY_GREEN = new THREE.Color(0x00a552);

/** Everything that marks a course while it is on. */
export class Marks {
  readonly root = new THREE.Group();
  /** Buoys and pylons one can run into. */
  readonly posts: Post[] = [];
  private sets: { m: THREE.InstancedMesh; l: Post[] }[] = [];
  private arches: { o: THREE.Object3D; y: number; x: number; z: number }[] = [];
  private rings: { o: THREE.Object3D; gate: number }[] = [];
  private beams = new Beams(); private curtains = new Curtains(); private halos: Halos | null = null;
  private left = solid(pointer(0x12b864)); private right = solid(pointer(0xf5402c)); private ahead = solid(chevrons());
  /** The gate that was last driven through or missed, and how long ago. */
  private gone: { l: Line; t: number; ok: boolean } | null = null;
  private t = 0;
  /** For aircraft: the dotted line. */
  readonly trail: Trail | null = null; private air: boolean;
  /** How high waves lift what floats at a point, on courses that have them. */
  lift: (x: number, z: number) => number = () => 0;

  /** `air` is where an aircraft starts. */
  constructor(private W: World, private plan: Line[], name: string, private wet: boolean, laps = 1, air?: { x: number; z: number; yaw: number; y?: number }) {
    this.air = !!air;
    this.root.name = 'race';
    const by: Record<string, Post[]> = {}, post = (x: number, z: number, side: 1 | -1, gate: number, kind: string, h = 2.4) => { const p: Post = { x, z, y: W.surface(x, z).y, h, side, gate, tip: 0, tx: 0, tz: 0, flat: !wet }; this.posts.push(p); (by[kind] ??= []).push(p); }, bulbs: { p: number[]; c: number[]; i: number[]; f: number[] } = { p: [], c: [], i: [], f: [] };
    for (const l of plan) {
      const at = (k: number): [number, number] => [l.x + l.rx * k, l.z + l.rz * k], turn = Math.atan2(-l.nz, l.nx);
      if (l.mark === 'pair') { post(...at(l.a), -1, l.i, 'can'); post(...at(l.b), 1, l.i, 'cone'); }
      else if (l.mark === 'left' || l.mark === 'right') { const s = l.mark === 'left' ? -1 : 1, h = tall(l); if (air) post(l.x, l.z, s, l.i, `${l.g.tint ?? (s < 0 ? GREEN : RED)}/${h}`, h); else post(l.x, l.z, s, l.i, s < 0 ? 'can' : 'cone'); }
      else if (l.mark === 'pylons') { const h = tall(l), c = l.g.tint, of = (d: number) => `${c === undefined ? d : c}/${h}`; post(...at(l.a), -1, l.i, of(GREEN), h); post(...at(l.b), 1, l.i, of(RED), h); if (l.last) { const o = cloth((l.b - l.a) / 2, laps > 1 ? 'START AND FINISH' : 'FINISH'); o.position.set(l.x, W.surface(l.x, l.z).y + h + 0.6, l.z); o.rotation.y = turn; this.root.add(o); this.arches.push({ o, y: o.position.y, x: l.x, z: l.z }); } }
      else if (l.mark === 'arch') { const H = air ? Math.min(34, l.hi + 6) : 6.6, o = arch((l.b - l.a) / 2, H, name, l.last ? (laps > 1 ? 'START AND FINISH' : 'FINISH') : '', air ? 2.1 : 1), y = W.surface(l.x, l.z).y, [x, z] = at((l.a + l.b) / 2); o.position.set(x, y, z); o.rotation.y = turn; this.root.add(o); this.arches.push({ o, y, x, z });
        if (air) for (const k of [l.a, l.b]) for (let e = 3; e < H - 4; e += 4) { bulbs.p.push(l.x + l.rx * k, y + e, l.z + l.rz * k); bulbs.c.push(...(k < 0 ? C_GREEN : C_RED).toArray()); bulbs.i.push(l.i); bulbs.f.push(0.02 + e / 40); } }
      else if (l.mark === 'line') this.root.add(stripe(W, l));
      else if (l.mark === 'ring') { const o = solid(hoop((l.b - l.a) / 2)); o.castShadow = false; o.position.set(l.x, W.surface(l.x, l.z).y + (l.lo + l.hi) / 2, l.z); o.rotation.y = turn; this.root.add(o); this.rings.push({ o, gate: l.i });
        const r = (l.b - l.a) / 2, n = Math.round(r * 1.1); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, u = Math.cos(a) * r; bulbs.p.push(l.x + l.rx * u, o.position.y + Math.sin(a) * r, l.z + l.rz * u); bulbs.c.push(...C_WARM.toArray()); bulbs.i.push(l.i); bulbs.f.push(0.02 + k / n); } }
    }
    for (const [k, l] of Object.entries(by)) {
      const S = k === 'can' ? can() : k === 'cone' ? cone() : pylon(Number(k.split('/')[1]), Number(k.split('/')[0])), m = new THREE.InstancedMesh(geometry(S.done()), PROP, l.length);
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.root.add(m); this.sets.push({ m, l });
    }
    if (this.posts.length || bulbs.i.length) this.halos = new Halos([...this.posts.flatMap((p) => [p.x, p.y + p.h, p.z]), ...bulbs.p], [...this.posts.flatMap((p) => (p.side < 0 ? C_GREEN : C_RED).toArray()), ...bulbs.c], [...this.posts.map((p) => p.gate), ...bulbs.i], [...this.posts.map(() => 0), ...bulbs.f]);
    if (air) this.root.add((this.trail = new Trail(W, plan, air, laps > 1)).points);
    for (const a of [this.left, this.right, this.ahead]) { a.visible = false; a.castShadow = false; }
    this.root.add(this.beams.mesh, this.curtains.mesh, this.left, this.right, this.ahead);
    if (this.halos) this.root.add(this.halos.points);
  }

  /** Somebody went through a gate, or past it. */
  pass(l: Line, ok: boolean) { this.gone = { l, t: 0, ok }; }

  /** The opening of a gate as a curtain. */
  private curtain(l: Line, y: number, eye: THREE.Vector3, color: THREE.Color, alpha: number, flash = 0) {
    if (l.mark === 'ring' || l.mark === 'none') return;
    const one = l.mark === 'left' || l.mark === 'right', a = one ? 0 : l.a, b = l.mark === 'left' ? Math.min(l.b, 24) : l.mark === 'right' ? -Math.min(-l.a, 24) : l.b, far = Math.hypot(l.x - eye.x, l.z - eye.z), h = this.air ? (flash ? 4 + flash * 4 : tall(l)) : (this.wet ? 1 : 0.7) * Math.max(2.4, Math.min(9, 1.6 + far * 0.03)) * (1 + flash * 1.4);
    this.curtains.add(l.x + l.rx * a, y + 0.06, l.z + l.rz * a, l.x + l.rx * b, l.z + l.rz * b, h, one && !flash, color, alpha, flash);
  }

  private day = [new THREE.Color(), new THREE.Color()];
  private tint = new THREE.Color(); private m4 = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private v = new THREE.Vector3(); private one = new THREE.Vector3(1, 1, 1);
  /** `next` counts gates within a lap, `after` is the one behind it or -1. `rise` grows from 0 to 1 while the marks come up. */
  update(dt: number, next: number, after: number, rise: number, wind: number, height: number, eye: THREE.Vector3, at?: { x: number; z: number }, hints = true) {
    this.t += dt;
    if (at) this.trail?.update(dt, next, after, at.x, at.z, height, hints);
    const { t, W } = this, A = this.wet ? 0.05 + 0.11 * Math.min(1, wind / 9) : 0, down = this.wet ? -3.2 * (1 - rise) ** 2 : 0;
    for (const { m, l } of this.sets) {
      l.forEach((p, i) => {
        p.tip *= Math.exp(-2.2 * dt);
        const k = p.tip * Math.cos(p.tip * 9), h = A * (Math.sin(t * 1.5 + p.x * 0.12) + 0.5 * Math.sin(t * 2.3 + p.z * 0.2)) + this.lift(p.x, p.z);
        m.setMatrixAt(i, this.m4.compose(this.v.set(p.x, p.y + h + down, p.z), this.q.setFromEuler(this.e.set(Math.sin(t * 1.3 + p.x) * 0.5 * A + p.tz * k, 0, Math.sin(t * 1.1 + p.z) * 0.5 * A - p.tx * k)), this.one));
      });
      m.instanceMatrix.needsUpdate = true;
    }
    for (const a of this.arches) a.o.position.y = a.y + down * 2.4 + A * 0.5 * Math.sin(t * 1.4 + a.x);
    for (const r of this.rings) { r.o.visible = r.gate === next || r.gate === after; r.o.scale.setScalar(r.gate === next ? 1 + 0.03 * Math.sin(t * 4.5) : 0.9); }
    // The next two gates are lit up, the nearer one more.
    const night = U.uNight.value, green = this.day[0].lerpColors(DAY_GREEN, C_GREEN, night), red = this.day[1].lerpColors(DAY_RED, C_RED, night);
    this.beams.clear(); this.curtains.clear();
    this.left.visible = this.right.visible = this.ahead.visible = false;
    if (this.gone && (this.gone.t += dt) > 0.36) this.gone = null;
    if (this.gone) { const { l, ok, t: age } = this.gone; this.curtain(l, W.surface(l.x, l.z).y, eye, ok ? C_GOLD : red, 0.7, Math.max(0.001, age / 0.36)); }
    if (rise > 0.6) for (const [i, a] of [[after, 0.4], [next, 1]] as const) {
      const l = this.plan[i];
      if (!l) continue;
      const y = W.surface(l.x, l.z).y + this.lift(l.x, l.z), H = this.wet ? 14 : 9, single = l.mark === 'left' || l.mark === 'right', foot = this.air && (single || l.mark === 'pylons') ? tall(l) : 1.5, side = (k: number, c: THREE.Color) => this.beams.add(l.x + l.rx * k, y + foot, l.z + l.rz * k, H, c, a), wide = l.mark === 'pair' || l.mark === 'arch' || l.mark === 'pylons' || l.mark === 'line';
      if (wide) { const c = l.g.tint === undefined ? null : this.tint.set(l.g.tint); side(l.a, c ?? green); side(l.b, c ?? red); } else if (l.mark === 'left') side(0, green); else if (l.mark === 'right') side(0, red); else if (l.mark === 'none') side((l.a + l.b) / 2, C_GOLD);
      this.curtain(l, y, eye, l.mark === 'left' ? green : l.mark === 'right' ? red : C_GOLD, i === next ? 1 : 0.3);
      if (i !== next) continue;
      // Grows with the distance, so that it can be read from the gate before.
      const turn = Math.atan2(-l.nz, l.nx), size = Math.max(1, Math.min(5, Math.hypot(l.x - eye.x, l.z - eye.z) / 38)), up = Math.sin(t * 3.2) * 0.16 + (size - 1) * 1.3;
      if (single) { const s = l.mark === 'left' ? 1 : -1, o = s > 0 ? this.left : this.right, k = s * (2.2 * size + (this.air ? 2 : 0)); o.visible = true; o.position.set(l.x + l.rx * k, y + (this.air ? tall(l) * 0.45 : 3.2) + up, l.z + l.rz * k); o.scale.setScalar(size); o.rotation.y = turn + (s > 0 ? 0 : Math.PI); }
      else if (this.air && l.mark !== 'ring') { const k = (l.a + l.b) / 2, o = this.ahead; o.visible = true; o.position.set(l.x + l.rx * k, y + Math.max(2.6, (l.lo + Math.min(l.hi, 40)) / 2) + up, l.z + l.rz * k); o.rotation.y = turn; o.scale.setScalar(1.25 * size); }
    }
    this.curtains.done();
    this.beams.done();
    this.halos?.update(next, height);
  }

  /** The buoy that something round at (x, z) touches, or null. */
  hit(x: number, z: number, r: number): Post | null { for (const p of this.posts) if (Math.abs(p.x - x) < r + 0.7 && Math.hypot(p.x - x, p.z - z) < r + 0.7) return p; return null; }
  /** Knock one over; it comes up again. */
  knock(p: Post, vx: number, vz: number) { const l = Math.hypot(vx, vz) || 1; p.tip = Math.min(1.1, 0.35 + l * 0.05); p.tx = vx / l; p.tz = vz / l; }

  dispose() {
    this.root.removeFromParent();
    this.beams.dispose(); this.curtains.dispose(); this.halos?.dispose(); this.trail?.dispose();
    free(this.root);
  }
}
