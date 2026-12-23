import * as THREE from 'three';
import { M, solid } from '../../../game/art';
import type { Game } from '../../../game/game';
import { U } from '../../../render/materials';
import { el, text } from '../../../ui/dom';
import { Shape } from '../../../world/build/shape';

/** What batting practice puts into the picture: ball, bat, trail, quiet signs and words. */
export const LENGTH = 0.85;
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
/** A ball of radius 1, bright enough to follow. */
export function ball(): THREE.Mesh {
  const S = new Shape();
  S.ball(0, 0, 0, 1, 1, 1, 12, 0xffffff, M.SIGN);
  for (const s of [1, -1]) S.tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2, y = 0.44 * Math.cos(2 * a) * s, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y + 0.0, Math.sin(a) * r]; }), Array(13).fill(0.05), 4, 0xc93a34, 0, false);
  const m = solid(S);
  m.name = 'baseball';
  return m;
}
/** Is there so much snow that a white ball gets lost? */
export const snowy = () => U.uSnow.value > 0.35;

const N = 64;
/** The way a ball has come: a ribbon that always faces the camera and thins out behind. */
export class Trail {
  readonly mesh: THREE.Mesh;
  private pts = new Float32Array(N * 3); private n = 0;
  private pos = new Float32Array(N * 6); private a = new Float32Array(N * 2);
  readonly color = new THREE.Color(1, 1, 1);
  constructor() {
    const g = new THREE.BufferGeometry(), idx: number[] = [];
    for (let i = 1; i < N; i++) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', new THREE.BufferAttribute(this.a, 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uColor: { value: this.color }, uNight: U.uNight },
      vertexShader: 'attribute float a; varying float v; void main() { v = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uColor; uniform float uNight; varying float v; void main() { if (v < 0.01) discard; gl_FragColor = vec4(uColor * (1.0 - 0.25 * uNight), v);\n#include <colorspace_fragment>\n}',
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 14; this.mesh.visible = false;
  }
  clear() { this.n = 0; this.mesh.visible = false; }
  /** Add the place where the ball is now. Points closer than `gap` metres together are joined. */
  add(x: number, y: number, z: number, gap = 0.3) {
    const p = this.pts, k = (this.n - 1) * 3;
    if (this.n > 1 && Math.hypot(x - p[k - 3], y - p[k - 2], z - p[k - 1]) < gap) { p[k] = x; p[k + 1] = y; p[k + 2] = z; return; }
    if (this.n === N) { p.copyWithin(0, 3); this.n--; }
    p[this.n * 3] = x; p[this.n * 3 + 1] = y; p[this.n * 3 + 2] = z;
    this.n++;
  }
  /** Lay the ribbon: `wide` is its width in metres at the ball for a distance of one metre from the eye. */
  draw(cam: THREE.Vector3, wide: number, least: number, strength: number) {
    const { pts: p, n, pos, a } = this;
    this.mesh.visible = n > 1 && strength > 0.01;
    if (!this.mesh.visible) return;
    for (let i = 0; i < N; i++) {
      const j = Math.min(i, n - 1) * 3, q = Math.min(Math.max(i, 1), n - 1) * 3, x = p[j], y = p[j + 1], z = p[j + 2];
      const tx = p[q] - p[q - 3], ty = p[q + 1] - p[q - 2], tz = p[q + 2] - p[q - 1], ex = cam.x - x, ey = cam.y - y, ez = cam.z - z, d = Math.hypot(ex, ey, ez) || 1;
      let sx = ty * ez - tz * ey, sy = tz * ex - tx * ez, sz = tx * ey - ty * ex;
      const l = Math.hypot(sx, sy, sz) || 1, f = n > 1 ? Math.min(i, n - 1) / (n - 1) : 0, w = (Math.max(least, d * wide) * (0.15 + 0.85 * f)) / 2 / l;
      sx *= w; sy *= w; sz *= w;
      pos[i * 6] = x + sx; pos[i * 6 + 1] = y + sy; pos[i * 6 + 2] = z + sz; pos[i * 6 + 3] = x - sx; pos[i * 6 + 4] = y - sy; pos[i * 6 + 5] = z - sz;
      a[i * 2] = a[i * 2 + 1] = i >= n ? 0 : f * f * strength;
    }
    this.mesh.geometry.getAttribute('position').needsUpdate = true; this.mesh.geometry.getAttribute('a').needsUpdate = true;
  }
}

/** Dots of the aim, then the ring that closes and the small one it closes on, the shadow of the ball, and the mark where it will come down. */
export const DOTS = 9, RING = DOTS, MEETS = DOTS + 1, SHADE = DOTS + 2, SPOT = DOTS + 3, SIGNS = DOTS + 4;
/** Flat signs over the picture, all in one draw call. */
export class Signs {
  readonly mesh: THREE.Mesh;
  private place = Array.from({ length: SIGNS }, () => new THREE.Vector4());
  private look = Array.from({ length: SIGNS }, () => new THREE.Vector4());
  constructor() {
    const pos: number[] = [], id: number[] = [], idx: number[] = [];
    for (let i = 0; i < SIGNS; i++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, 0); id.push(i); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uPlace: { value: this.place }, uLook: { value: this.look } },
      vertexShader: `attribute float id; uniform vec4 uPlace[${SIGNS}], uLook[${SIGNS}]; varying vec2 q; varying vec4 v; varying float k;
        void main() {
          int i = int(id + 0.5); vec4 p = uPlace[i]; v = uLook[i]; q = position.xy; k = id;
          vec4 e;
          if (i > ${MEETS}) { e = viewMatrix * vec4(p.x + position.x * p.w, p.y, p.z - position.y * p.w, 1.0); e.xyz *= 0.995; } else { e = viewMatrix * vec4(p.xyz, 1.0); e.xy += position.xy * p.w; }
          gl_Position = v.w > 0.0 ? projectionMatrix * e : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `varying vec2 q; varying vec4 v; varying float k;
        void main() {
          float d = length(q), e = max(fwidth(d), 1e-4), a; vec3 c = v.rgb;
          if (k < ${RING}.0 - 0.5) a = clamp((0.8 - d) / e + 0.5, 0.0, 1.0);
          else if (k < ${MEETS}.5) { float w = 0.045 + e * (k < ${RING}.5 ? 1.5 : 0.8); a = clamp((w - abs(d - 0.9)) / e + 0.5, 0.0, 1.0); float o = clamp((w + 0.05 - abs(d - 0.9)) / e + 0.5, 0.0, 1.0) * 0.45; c = mix(vec3(0.05, 0.08, 0.10), c, a); a = max(a, o); }
          else if (k < ${SHADE}.5) { a = smoothstep(1.0, 0.2, d); c = vec3(0.02, 0.03, 0.03); }
          else a = clamp((0.05 + e - abs(d - 0.9)) / e + 0.5, 0.0, 1.0);
          a *= v.w;
          if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 13; this.mesh.visible = false;
  }
  /** Show sign `i`: its middle, half its size in metres, strength, and a colour of three parts from 0 to 1. */
  put(i: number, x: number, y: number, z: number, size: number, alpha: number, r = 0.97, g = 0.96, b = 0.92) { this.place[i].set(x, y, z, size); this.look[i].set(r, g, b, alpha); if (alpha > 0) this.mesh.visible = true; }
  hide(i: number) { this.look[i].w = 0; }
  clear() { for (const l of this.look) l.w = 0; this.mesh.visible = false; }
}

const MARK = 'position:absolute;left:0;top:0;pointer-events:none;font:750 30px/1 var(--display);color:#fff;white-space:nowrap;text-shadow:0 1px 3px #17252fee,0 0 14px #17252f99;will-change:transform;transition:opacity .25s;';
/** Words at a place in the world, for a moment. */
export class Words {
  private list: { e: HTMLElement; x: number; y: number; z: number; t: number; big?: boolean }[] = [];
  private v = new THREE.Vector3();
  constructor(private g: Game, n = 3) { for (let i = 0; i < n; i++) { const e = el('div'); e.style.cssText = MARK; e.hidden = true; g.hud.root.append(e); this.list.push({ e, x: 0, y: 0, z: 0, t: 0 }); } }
  /** `slot` 0 is the timing of a swing, 1 the length of a hit, 2 the aim. A big one goes with a card: it stands below its place in the world, but always between the card and the messages.
   *  A phone has no room for more than one place between them. Without an x they stand in the middle of the screen, `y` of the way down. */
  say(slot: number, t: string, x: number, y: number, z: number, seconds: number, big = false) {
    const w = this.list[slot];
    text(w.e, t); w.e.style.fontSize = big ? '46px' : slot === 2 ? '21px' : '30px';
    w.x = x; w.y = y; w.z = z; w.t = seconds; w.big = big;
  }
  clear(slot = -1) { this.list.forEach((w, i) => { if (slot < 0 || i === slot) { w.t = 0; w.e.hidden = true; } }); }
  update(dt: number) {
    const off = document.body.classList.contains('bare') || !this.g.input.active;
    for (const w of this.list) {
      if (w.t <= 0) { if (!w.e.hidden) w.e.hidden = true; continue; }
      w.t -= dt;
      const v = this.v.set(w.x, w.y, w.z).project(this.g.stage.camera);
      if (Number.isNaN(w.x)) v.set(0, 1 - 2 * w.y, 0);
      const fixed = w.big && this.g.hud.touch, tall = innerWidth < innerHeight, show = w.t > 0 && (fixed || v.z < 1) && !off;
      w.e.hidden = !show;
      if (!show) continue;
      // Never over the edge of a small screen.
      const X = Math.min(innerWidth - 90, Math.max(90, ((v.x + 1) * innerWidth) / 2)), Y = Math.min(w.big ? 0.6 * innerHeight : innerHeight - 120, Math.max(w.big ? 0.29 * innerHeight : 60, ((1 - v.y) * innerHeight) / 2));
      w.e.style.top = fixed ? 'auto' : '0'; w.e.style.bottom = fixed ? `calc(${tall ? 296 : 112}px + env(safe-area-inset-bottom))` : 'auto';
      w.e.style.transform = fixed ? `translate(${(tall ? 0.54 : 0.5) * innerWidth}px) translate(-50%)` : `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) translate(-50%, ${w.big ? 45 : -100}%)`; w.e.style.opacity = w.t < 0.25 ? '0' : '1';
    }
  }
}
