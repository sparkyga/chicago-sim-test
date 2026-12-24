import * as THREE from 'three';
import { M, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { el, text } from '../../ui/dom';
import { Shape } from '../../world/build/shape';
import type { Make } from './flight';
import { LENGTH } from './moves';

/** What the games with a bat or a glove put into the picture: bat, ball, glove, the trail of a ball, quiet signs, and words.
 *  Everything is made once and moved; nothing in here knows a rule. */

// ------------------------------------------------------------------- things --
/** A bat along +y with its knob at the origin. */
export function bat(): THREE.Mesh {
  const S = new Shape(), wood = 0xc99a5b;
  S.tube([[0, -0.012, 0], [0, 0, 0], [0, 0.014, 0], [0, 0.024, 0]], [0.018, 0.026, 0.024, 0.013], 10, 0xb98848);
  S.tube([[0, 0.02, 0], [0, 0.3, 0]], [0.0135, 0.0145], 9, 0x2b2a28, 0, false);
  S.tube([[0, 0.3, 0], [0, 0.42, 0], [0, 0.56, 0], [0, 0.66, 0], [0, 0.8, 0], [0, 0.835, 0], [0, LENGTH, 0]], [0.0142, 0.0185, 0.0275, 0.0325, 0.033, 0.027, 0.012], 12, wood, M.GLOSS);
  S.tube([[0, 0.615, 0], [0, 0.63, 0]], [0.0322, 0.0326], 12, 0x7c4a22, 0, false);
  const m = solid(S);
  m.name = 'bat';
  return m;
}
/** A ball of radius 1, bright enough to follow: a baseball with red seams, the big one with pale ones, a pink one made of rubber. */
export function ball(make: Make = 'hard'): THREE.Mesh {
  const S = new Shape(), skin = make === 'rubber' ? 0xf08a86 : make === 'big' ? 0xf7f3e6 : 0xffffff;
  S.ball(0, 0, 0, 1, 1, 1, 12, skin, M.SIGN);
  if (make !== 'rubber') for (const s of [1, -1]) S.tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2, y = 0.44 * Math.cos(2 * a) * s, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; }), Array(13).fill(make === 'big' ? 0.035 : 0.05), 4, make === 'big' ? 0xb9ae98 : 0xc93a34, 0, false);
  const m = solid(S);
  m.name = 'baseball';
  return m;
}
/** Is there so much snow that a white ball gets lost? */
export const snowy = () => U.uSnow.value > 0.35;
/** White balls are orange while it lies. Call it now and then. */
export function dye(m: THREE.Mesh, gold = false) {
  const k = gold ? 2 : snowy() ? 1 : 0;
  if (m.userData.dye === k) return;
  m.userData.dye = k;
  const c = m.geometry.getAttribute('pcol') as THREE.BufferAttribute;
  for (let i = 0; i < c.count; i++) if (c.getW(i) > 0.02) c.setXYZ(i, 1, k === 2 ? 0.74 : k ? 0.42 : 1, k === 2 ? 0.16 : k ? 0.1 : 1);
  c.needsUpdate = true;
}
/** A glove for the left hand of a figure, in the frame of the hand: it hangs along -y, the thumb is at +x and the pocket opens to the palm. */
export function glove(): THREE.Object3D {
  const S = new Shape(), a = 0x8a5530, b = 0x6d3f22;
  S.at(0.004, -0.07, 0.03);
  S.ball(0, -0.02, 0, 0.085, 0.105, 0.036, 7, a); // the heel and the back
  for (const [x, l, w] of [[-0.062, 0.115, 0.023], [-0.024, 0.14, 0.024], [0.016, 0.135, 0.024]] as const) S.tube([[x * 0.8, -0.06, 0.004], [x, -0.06 - l * 0.55, -0.012], [x * 0.92, -0.06 - l, -0.04]], [w, w * 1.04, w * 0.72], 5, a);
  S.tube([[0.055, 0.0, 0], [0.094, -0.05, -0.014], [0.092, -0.112, -0.036]], [0.026, 0.026, 0.017], 5, a);
  S.tube([[0.032, -0.085, -0.006], [0.052, -0.13, -0.024], [0.07, -0.115, -0.03]], [0.012, 0.013, 0.012], 4, b); // the web
  S.at(0, 0, 0);
  const m = solid(S);
  m.name = 'glove';
  return m;
}

// ------------------------------------------------------------------- trail --
/** The way a ball has come: a ribbon that always faces the camera and thins out behind. `n` points; at 1.1 m apart 160 of them hold the longest home run. */
export class Trail {
  readonly mesh: THREE.Mesh;
  private pts: Float32Array; private n = 0;
  private pos: Float32Array; private a: Float32Array; // strength, and which side
  readonly color = new THREE.Color(1, 1, 1);
  constructor(private readonly most = 160) {
    const N = most, g = new THREE.BufferGeometry(), idx: number[] = [];
    this.pts = new Float32Array(N * 3); this.pos = new Float32Array(N * 6); this.a = new Float32Array(N * 4);
    for (let i = 0; i < N * 2; i++) this.a[i * 2 + 1] = i % 2 ? 1 : -1;
    for (let i = 1; i < N; i++) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', new THREE.BufferAttribute(this.a, 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uColor: { value: this.color }, uNight: U.uNight },
      vertexShader: 'attribute vec2 a; varying vec2 v; void main() { v = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // A dark edge, so that it can be seen against a bright sky as well as against the stands.
      fragmentShader: 'uniform vec3 uColor; uniform float uNight; varying vec2 v; void main() { if (v.x < 0.01) discard; float e = abs(v.y), k = smoothstep(0.45, 0.75, e); gl_FragColor = vec4(mix(uColor * (1.0 - 0.25 * uNight), vec3(0.015, 0.045, 0.09), k), v.x * mix(1.0, 0.42, k) * (1.0 - smoothstep(0.85, 1.0, e)));\n#include <colorspace_fragment>\n}',
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 14; this.mesh.visible = false; this.mesh.name = 'trail';
  }
  get length() { return this.n; }
  clear() { this.n = 0; this.mesh.visible = false; }
  /** Add the place where the ball is now. Points closer than `gap` metres together are joined. */
  add(x: number, y: number, z: number, gap = 0.3) {
    const p = this.pts, k = (this.n - 1) * 3;
    // The point where it bounced stays, or the corner would be cut off.
    if (this.n > 1 && !(p[k + 1] < p[k - 2] && y > p[k + 1] + 0.004) && Math.hypot(x - p[k - 3], y - p[k - 2], z - p[k - 1]) < gap) { p[k] = x; p[k + 1] = y; p[k + 2] = z; return; }
    if (this.n === this.most) { p.copyWithin(0, 3); this.n--; }
    p[this.n * 3] = x; p[this.n * 3 + 1] = y; p[this.n * 3 + 2] = z;
    this.n++;
  }
  /** Lay the ribbon: `wide` is its width in metres at the ball for a distance of one metre from the eye, `least` its smallest width. `stays` is how much of it is left at the far end:
   *  0 for a pitch, which is a comet, about 0.4 for a long hit, whose whole arc one wants to see. */
  draw(cam: { x: number; y: number; z: number }, wide: number, least: number, strength: number, stays = 0) {
    const { pts: p, n, pos, a } = this;
    this.mesh.visible = n > 1 && strength > 0.01;
    if (!this.mesh.visible) return;
    for (let i = 0; i < this.most; i++) {
      const at = Math.min(i, n - 1), j = at * 3, q = Math.min(Math.max(i, 1), n - 1) * 3, x = p[j], y = p[j + 1], z = p[j + 2];
      const tx = p[q] - p[q - 3], ty = p[q + 1] - p[q - 2], tz = p[q + 2] - p[q - 1], ex = cam.x - x, ey = cam.y - y, ez = cam.z - z, d = Math.hypot(ex, ey, ez) || 1;
      let sx = ty * ez - tz * ey, sy = tz * ex - tx * ez, sz = tx * ey - ty * ex;
      const l = Math.hypot(sx, sy, sz) || 1, f = at / (n - 1), w = (Math.max(least, d * wide) * (0.15 + 0.35 * stays + (0.85 - 0.35 * stays) * f)) / 2 / l;
      sx *= w; sy *= w; sz *= w;
      pos[i * 6] = x + sx; pos[i * 6 + 1] = y + sy; pos[i * 6 + 2] = z + sz; pos[i * 6 + 3] = x - sx; pos[i * 6 + 4] = y - sy; pos[i * 6 + 5] = z - sz;
      a[i * 4] = a[i * 4 + 2] = i >= n ? 0 : (stays * Math.min(1, f * 8) + (1 - stays) * f * f) * strength;
    }
    this.mesh.geometry.getAttribute('position').needsUpdate = true; this.mesh.geometry.getAttribute('a').needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

// ------------------------------------------------------------------- signs --
/** Kinds of signs. Facing the eye: `ring`, with a notch on its outside; `dot`; `bar`, the place of the barrel. Flat on the ground: `shade`, the soft shadow of a ball, and `spot`, a ring. */
export type Sign = 'ring' | 'dot' | 'bar' | 'shade' | 'spot';
const KIND: Record<Sign, number> = { ring: 0, dot: 1, bar: 2, shade: 3, spot: 4 };
/** The moment has come: ring and trail turn to this. */
export const GOLD: [number, number, number] = [1, 0.58, 0.07];
/** Quiet signs over the picture, all in one draw call. Say which ones you need, in the order in which they are drawn; later ones lie on top. */
export class Signs {
  readonly mesh: THREE.Mesh;
  private place: THREE.Vector4[]; private look: THREE.Vector4[]; private more: THREE.Vector4[];
  constructor(readonly kinds: readonly Sign[]) {
    const n = kinds.length, pos: number[] = [], id: number[] = [], idx: number[] = [];
    this.place = kinds.map(() => new THREE.Vector4()); this.look = kinds.map(() => new THREE.Vector4()); this.more = kinds.map(() => new THREE.Vector4());
    kinds.forEach((k, i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x * 1.3, y * 1.3, KIND[k]); id.push(i); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uPlace: { value: this.place }, uLook: { value: this.look }, uMore: { value: this.more } },
      vertexShader: `attribute float id; uniform vec4 uPlace[${n}], uLook[${n}], uMore[${n}]; varying vec2 q; varying vec4 v, w; varying float k;
        void main() {
          int i = int(id + 0.5); vec4 p = uPlace[i]; v = uLook[i]; w = uMore[i]; q = position.xy; k = position.z;
          vec4 e;
          if (k > 2.5) { e = viewMatrix * vec4(p.x + q.x * p.w, p.y, p.z - q.y * p.w, 1.0); e.xyz *= 0.995; }
          else { e = viewMatrix * vec4(p.xyz, 1.0); vec2 o = k > 1.5 ? vec2(q.x, q.y * w.z) : q; if (k > 1.5) o = vec2(o.x * cos(w.x) - o.y * sin(w.x), o.x * sin(w.x) + o.y * cos(w.x)); e.xy += o * p.w; }
          gl_Position = v.w > 0.0 ? projectionMatrix * e : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      // Ring: w.x where the notch is, w.y how strong, w.z how thick (1 is usual). Bar: w.x its slope, w.z its height for a length of one, w.y how clear its edge is. Spot: w.z how thick.
      fragmentShader: `varying vec2 q; varying vec4 v, w; varying float k;
        void main() {
          float d = length(q), e = max(fwidth(d), 1e-4), a; vec3 c = v.rgb; const vec3 dark = vec3(0.05, 0.08, 0.10);
          if (k < 0.5) {
            float h = (0.045 + e * 1.4) * max(w.z, 0.2), x = abs(d - 0.9); a = clamp((h - x) / e + 0.5, 0.0, 1.0);
            float o = clamp((h + 0.05 - x) / e + 0.5, 0.0, 1.0) * 0.45;
            if (w.y > 0.01) { // a small arrow on the outside
              vec2 u = vec2(cos(w.x), sin(w.x)); float r = dot(q, u) - 0.9 - h, s = abs(dot(q, vec2(-u.y, u.x))), t = clamp((0.24 * w.y - r - s * 0.9) / (e * 1.4) + 0.5, 0.0, 1.0) * step(-h, r);
              a = max(a, t); o = max(o, clamp((0.24 * w.y + 0.06 - r - s * 0.9) / (e * 1.4) + 0.5, 0.0, 1.0) * step(-h, r) * 0.45);
            }
            c = mix(dark, c, a); a = max(a, o);
          } else if (k < 1.5) a = clamp((0.8 - d) / e + 0.5, 0.0, 1.0);
          else if (k < 2.5) { // the barrel: round at its end, a little thinner toward the handle
            float r = w.z * (0.86 + 0.14 * smoothstep(-1.0, 0.4, q.x)), x = max(abs(q.x) - (1.0 - w.z), 0.0), y = q.y * w.z, s = length(vec2(x, y)) - r, f = max(fwidth(s), 1e-4);
            float in_ = clamp(0.5 - s / f, 0.0, 1.0), rim = clamp((w.z * 0.30 + f - abs(s + w.z * 0.16)) / f, 0.0, 1.0);
            a = max(in_ * (0.34 + 0.22 * (1.0 - abs(q.y))), rim * w.y); c = mix(c, c * 1.12, rim); a = max(a, clamp((w.z * 0.5 - s) / (w.z * 0.6), 0.0, 1.0) * 0.16);
          } else if (k < 3.5) { a = smoothstep(1.0, 0.2, d); c = vec3(0.02, 0.03, 0.03); }
          else { float h = 0.05 * max(w.z, 0.2) + e; a = clamp((h - abs(d - 0.9)) / e + 0.5, 0.0, 1.0); float o = clamp((h + 0.045 - abs(d - 0.9)) / e + 0.5, 0.0, 1.0) * 0.4; c = mix(dark, c, a); a = max(a, o); }
          a *= v.w;
          if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 13; this.mesh.visible = false; this.mesh.name = 'signs';
  }
  /** Show sign `i`: its middle, half its size in metres, strength, a colour of three parts from 0 to 1, and what its kind needs (see the shader). */
  put(i: number, x: number, y: number, z: number, size: number, alpha: number, [r, g, b]: readonly number[] = PALE, a = 0, b2 = 0, thick = 1) { this.place[i].set(x, y, z, size); this.look[i].set(r, g, b, alpha); this.more[i].set(a, b2, thick, 0); if (alpha > 0) this.mesh.visible = true; }
  hide(i: number) { this.look[i].w = 0; }
  clear() { for (const l of this.look) l.w = 0; this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
export const PALE = [0.97, 0.96, 0.92] as const;
/** The same on snow, where nobody sees a pale one. */
export const INK = [0.07, 0.15, 0.24] as const;

// ------------------------------------------------------------------- words --
const MARK = 'position:absolute;left:0;top:0;pointer-events:none;font:750 30px/1 var(--display);color:#fff;white-space:nowrap;text-shadow:0 1px 3px #17252fee,0 0 14px #17252f99;will-change:transform;transition:opacity .25s;';
interface Word { e: HTMLElement; x: number; y: number; z: number; t: number; big: boolean; fixed: boolean }
/** Words at a place in the world or on the screen, for a moment. */
export class Words {
  private list: Word[] = [];
  private v = new THREE.Vector3();
  constructor(private g: Game, n = 3) { for (let i = 0; i < n; i++) { const e = el('div', 'word'); e.style.cssText = MARK; e.hidden = true; g.hud.root.append(e); this.list.push({ e, x: 0, y: 0, z: 0, t: 0, big: false, fixed: false }); } }
  private put(slot: number, t: string, x: number, y: number, z: number, seconds: number, px: number, big: boolean, fixed: boolean) { const w = this.list[slot]; text(w.e, t); w.e.style.fontSize = `${px}px`; Object.assign(w, { x, y, z, t: seconds, big, fixed }); }
  /** At a place in the world. A big one stands below its place, but always between a card and the messages; a phone has no room for more than one place between them. */
  at(slot: number, t: string, x: number, y: number, z: number, seconds: number, px = 30, big = false) { this.put(slot, t, x, y, z, seconds, px, big, big && this.g.hud.touch); }
  /** On the screen: shares of its width and height, from the left and from the top. */
  on(slot: number, t: string, u: number, v: number, seconds: number, px = 30) {
    this.put(slot, t, u, v, NaN, seconds, px, false, false);
    // Not on the panel in the corner, which reaches far across a small window: right above it then. Measured once, when the word appears.
    const w = this.list[slot], p = document.querySelector?.('.hud .ride')?.getBoundingClientRect?.(); if (!p?.width) return;
    w.e.hidden = false; const wide = w.e.offsetWidth / 2, high = w.e.offsetHeight / 2;
    if (u * innerWidth + wide > p.left - 6 && u * innerWidth - wide < p.right + 6 && v * innerHeight + high > p.top - 6 && v * innerHeight - high < p.bottom) w.y = (p.top - 6 - high) / innerHeight;
  }
  /** The height for a headline: on a phone held upright it goes below the messages. */
  high(v: number) { const t = this.g.hud.touch; return v + (t ? (innerWidth < innerHeight ? 0.085 : 0.02) : 0); }
  clear(slot = -1) { this.list.forEach((w, i) => { if (slot < 0 || i === slot) { w.t = 0; w.e.hidden = true; } }); }
  /** Is something there? */
  busy(slot: number) { return this.list[slot].t > 0; }
  update(dt: number) {
    const off = document.body.classList.contains('bare') || !this.g.input.active;
    for (const w of this.list) {
      if (w.t <= 0) { if (!w.e.hidden) w.e.hidden = true; continue; }
      w.t -= dt;
      const flat = Number.isNaN(w.z), v = flat ? this.v.set(w.x * 2 - 1, 1 - 2 * w.y, 0) : this.v.set(w.x, w.y, w.z).project(this.g.stage.camera), tall = innerWidth < innerHeight, show = w.t > 0 && (w.fixed || v.z < 1) && !off;
      w.e.hidden = !show;
      if (!show) continue;
      // Never over the edge of a small screen.
      const X = Math.min(innerWidth - 90, Math.max(90, ((v.x + 1) * innerWidth) / 2)), Y = flat ? w.y * innerHeight : Math.min(w.big ? 0.6 * innerHeight : innerHeight - 120, Math.max(w.big ? 0.29 * innerHeight : 60, ((1 - v.y) * innerHeight) / 2));
      w.e.style.top = w.fixed ? 'auto' : '0'; w.e.style.bottom = w.fixed ? `calc(${tall ? 296 : 112}px + env(safe-area-inset-bottom))` : 'auto';
      w.e.style.transform = w.fixed ? `translate(${(tall ? 0.54 : 0.5) * innerWidth}px) translate(-50%)` : `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) translate(-50%, ${w.big ? 45 : flat ? -50 : -100}%)`; w.e.style.opacity = w.t < 0.25 ? '0' : '1';
    }
  }
}
