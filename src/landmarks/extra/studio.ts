import * as THREE from 'three';
import type { Look } from '../../core/save';
import { solid, paint } from '../../game/art';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { Company, type Lens, type Reel } from './reel';

export const WIDE = 640, HIGH = 480;
const PAPER = '#f3f1e8', SERIF = "Georgia, 'Times New Roman', 'DejaVu Serif', serif";
type C = CanvasRenderingContext2D;

/** What the picture is like at the moment: how open the iris is and where, and how much of a card is seen. */
export interface Print { frame: number; iris: number; ix: number; iy: number; card: number; flash: number; /** Snow in the picture. */ snow: number }

/** The old stock sees no red and a lot of blue, has little to say about anything between black and white, and has been through many projectors. */
const FILM = /* glsl */`
uniform sampler2D tScene, tCard; uniform float uFrame, uCard, uFlash, uSnow, uAspect; uniform vec3 uIris; varying vec2 vUv;
float h1(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uFrame * 3.17) * 43758.5453); }
void main() {
  vec2 p = vUv + vec2((h1(uFrame) - 0.5) * 0.0022, (h1(uFrame + 7.0) - 0.5) * 0.004 + (h1(uFrame + 3.0) > 0.988 ? 0.016 : 0.0));
  vec3 c = pow(max(texture2D(tScene, p).rgb, 0.0), vec3(0.4545));
  float s = dot(c, vec3(0.34, 0.41, 0.25)), v = texture2D(tCard, p).r;
  // A little light spills from bright places, and the lens is soft at the sides.
  float b = 0.0; for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; b += dot(texture2D(tScene, p + vec2(cos(a), sin(a) * uAspect) * 0.007).rgb, vec3(0.2, 0.45, 0.35)); }
  s = mix(s, pow(b / 8.0, 0.4545), 0.22 + 0.4 * smoothstep(0.35, 0.75, length(vUv - 0.5)));
  // Exposed for faces, all of them: what is dark keeps its shape, and only what is painted black is black.
  s = clamp((s - 0.09) * 1.42, 0.0, 1.0); s = pow(s, 0.78); s = mix(s, s * s * (3.0 - 2.0 * s), 0.6);
  if (uSnow > 0.0) for (int l = 0; l < 3; l++) { float k = 9.0 + float(l) * 6.0; vec2 q = vUv * vec2(k * 1.333, k); q.y += uFrame * (0.5 - float(l) * 0.09); q.x += sin(uFrame * 0.05 + q.y * 0.7 + float(l)) * 0.4; vec2 g = floor(q), f = fract(q) - 0.5; float r = fract(sin(dot(g, vec2(41.3, 289.1)) + float(l) * 7.0) * 43758.5); if (r < 0.34 * uSnow) s = mix(s, 1.0, smoothstep(0.16, 0.05, length(f - vec2(r * 2.0 - 0.34, 0.2 - r)))); }
  s = mix(s, v, uCard);
  s += (h2(floor(vUv * vec2(420.0, 315.0))) - 0.5) * 0.085 * (0.4 + s);
  s *= 1.0 - 0.72 * smoothstep(0.36, 0.86, length((vUv - 0.5) * vec2(1.12, 1.0)));
  s *= 1.0 - h1(uFrame + 21.0) * 0.11;
  float g = floor(uFrame / 7.0), x = h1(g) + (h1(uFrame) - 0.5) * 0.003;
  if (h1(g + 4.0) < 0.5) s += smoothstep(0.0016, 0.0004, abs(vUv.x - x - vUv.y * 0.003)) * (0.14 + 0.2 * h1(uFrame + 1.0));
  x = h1(g + 31.0); if (h1(g + 9.0) < 0.3) s *= 1.0 - 0.4 * smoothstep(0.0016, 0.0004, abs(vUv.x - x));
  for (int i = 0; i < 4; i++) { float f = float(i); if (h1(uFrame * 3.0 + f) > 0.45) continue; vec2 d = (vUv - vec2(h1(uFrame * 1.7 + f), h1(uFrame * 2.3 + f))) * vec2(1.333, 1.0); if (length(d) < 0.0018 + 0.004 * h1(uFrame + f)) s = h1(uFrame + f * 5.0) < 0.6 ? 0.03 : 0.95; }
  s = mix(s, 1.0, uFlash);
  float e = length((vUv - uIris.xy) * vec2(1.333, 1.0)); s *= smoothstep(uIris.z, uIris.z - 0.02, e);
  vec3 o = mix(vec3(0.018, 0.017, 0.016), vec3(0.957, 0.945, 0.905), clamp(s, 0.0, 1.0));
  gl_FragColor = vec4(pow(o, vec3(2.2)), 1.0);
}`;
const FLAT = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** A cloud that comes up where something fell. */
class Dust {
  readonly points: THREE.Points; private mat: THREE.PointsMaterial; private from: Float32Array; private pos: THREE.BufferAttribute;
  constructor(n: number, wide: number, deep: number, seed: number) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, G = new THREE.BufferGeometry(); this.from = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) this.from.set([(r() - 0.5) * deep, 0.05 + r() * 0.2, (r() - 0.5) * wide, (r() - 0.5) * 1.6, 0.5 + r() * 1.7, (r() - 0.5) * 2.2], i * 6);
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3); G.setAttribute('position', this.pos);
    const map = paint(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    this.mat = new THREE.PointsMaterial({ map, size: 1.5, transparent: true, depthWrite: false, color: 0xe8e0d0 }); this.points = new THREE.Points(G, this.mat); this.points.frustumCulled = false; this.points.visible = false;
  }
  /** `t` seconds after it began. */
  at(t: number, x: number, y: number, z: number, k = 1) {
    const on = t >= 0 && t < 3.4; this.points.visible = on; if (!on) return; const a = this.pos.array as Float32Array, u = 1 - Math.exp(-t * 2.6);
    for (let i = 0, n = a.length / 3; i < n; i++) { const o = i * 6, f = this.from; a[i * 3] = x + f[o] + f[o + 3] * u * k; a[i * 3 + 1] = y + f[o + 1] + f[o + 4] * u * k; a[i * 3 + 2] = z + f[o + 2] + f[o + 5] * u * k; }
    this.pos.needsUpdate = true; this.mat.size = (1.0 + 2.1 * u) * k; this.mat.opacity = Math.min(1, t * 12) * Math.max(0, 1 - t / 3.4) ** 1.5 * (k < 1 ? 0.35 : 0.5);
  }
  dispose() { this.points.geometry.dispose(); this.mat.map?.dispose(); this.mat.dispose(); this.points.removeFromParent(); }
}

/** A world of its own with nothing in it but the stage, always at noon, and a camera that somebody turns by hand. It draws into `map`, on the lot as in the cinema. */
export class Studio {
  readonly scene = new THREE.Scene(); readonly cast: Company; readonly cam = new THREE.PerspectiveCamera(30, 4 / 3, 0.5, 80);
  readonly print: Print = { frame: 0, iris: 2, ix: 0.5, iy: 0.5, card: 0, flash: 0, snow: 0 };
  /** Mean brightness, for whatever the picture throws light on. */
  glow = 0.8;
  private raw: THREE.WebGLRenderTarget; private out: THREE.WebGLRenderTarget;
  private quad: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private flat = new THREE.Scene(); private eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private show: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>; private last = new THREE.Scene();
  private words: THREE.CanvasTexture; private written = ''; private dust = [new Dust(120, 6.4, 7.5, 11), new Dust(26, 1.3, 0.8, 5)]; private rest: { dispose(): void }[] = [];

  constructor(look: Look) {
    const { scene } = this, g = new THREE.Group(); scene.add(g); scene.background = new THREE.Color(0xdfe6ea); this.cast = new Company(g, look);
    // Ground around the boards, and a far row of roofs, painted.
    const S = new Shape(); S.quad([-14, -0.2, 40], [44, -0.2, 40], [44, -0.2, -40], [-14, -0.2, -40], 0xa89878); S.box(FENCE, 0.75, 0, 0.06, 1.9, 60, 0x9a7f5c); for (let z = -29; z < 30; z += 0.32) S.box(FENCE - 0.04, 0.75, z, 0.02, 1.9, 0.02, 0x4a3a28); for (const [x, z, h] of [[6.2, -3.4, 0.7], [6.6, 2.9, 0.9], [7.3, 3.4, 0.5]]) S.box(x, h / 2, z, 0.8, h, 0.8, 0xa9865a);
    const town = paint(1024, 256, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#eef2f4'); G.addColorStop(1, '#ffffff'); c.fillStyle = G; c.fillRect(0, 0, w, h); c.fillStyle = '#d9dee0'; for (const [x, y, q] of [[180, 44, 1.2], [460, 70, 0.8], [760, 36, 1.4]]) for (const [a, b, d] of [[-34, 6, 16], [-10, -4, 23], [18, 0, 20], [40, 8, 13]]) { c.beginPath(); c.arc(x + a * q, y + b * q, d * q, 0, 7); c.fill(); }
      const row = (seed: number, y0: number, col: string) => { let x = -10, k = seed; while (x < w) { const q = Math.sin(++k * 91.7) * 43758.5, r = q - Math.floor(q), d = 34 + r * 44, y = y0 - r * 30; c.fillStyle = col; c.beginPath(); c.moveTo(x, h); c.lineTo(x, y); if (r > 0.35) c.lineTo(x + d / 2, y - 17); c.lineTo(x + d, y); c.lineTo(x + d, h); c.fill(); if (r > 0.5) c.fillRect(x + d * 0.7, y - 22, 7, 30); c.fillStyle = 'rgba(70,74,78,0.35)'; for (let i = 0; i < 2; i++) c.fillRect(x + d * (0.22 + 0.36 * i), y + 12, d * 0.17, 13); x += d + 2; } };
      row(3, 172, '#b9c1c5'); // a tank on a roof, as everywhere in this town
      c.fillStyle = '#8d9498'; c.fillRect(496, 96, 34, 30); c.beginPath(); c.moveTo(492, 96); c.lineTo(513, 80); c.lineTo(534, 96); c.fill(); for (const x of [498, 512, 525]) c.fillRect(x, 126, 3, 44); row(20, 196, '#9aa2a6'); for (const x of [352, 700]) { c.fillStyle = '#5b5f60'; c.fillRect(x, 92, 4, 164); c.fillRect(x - 15, 102, 34, 3); c.fillRect(x - 12, 112, 28, 3); } });
    const far = new THREE.Mesh(new THREE.PlaneGeometry(56, 14), new THREE.MeshBasicMaterial({ map: town })); town.colorSpace = THREE.SRGBColorSpace; far.position.set(24, 6, 0); far.rotation.y = -Math.PI / 2; g.add(solid(S), far, this.dust[0].points, this.dust[1].points); this.rest.push(town, far.material, far.geometry);
    const sun = new THREE.DirectionalLight(0xfff4e2, 2.9), sky = new THREE.HemisphereLight(0xe6eef6, 0xb0a084, 1.55); sun.position.set(-11, 10, 5.5); sun.target.position.set(1.5, 0.5, 0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -7, near: 1, far: 34 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target, sky); this.rest.push(sun);
    this.raw = new THREE.WebGLRenderTarget(WIDE, HIGH, { type: THREE.HalfFloatType, samples: 4 }); this.out = new THREE.WebGLRenderTarget(WIDE, HIGH, { type: THREE.HalfFloatType, depthBuffer: false });
    this.words = paint(WIDE, HIGH, (c) => { c.fillStyle = '#0f0f0f'; c.fillRect(0, 0, WIDE, HIGH); });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FLAT, fragmentShader: FILM, depthTest: false, depthWrite: false, uniforms: { tScene: { value: this.raw.texture }, tCard: { value: this.words }, uFrame: { value: 0 }, uCard: { value: 0 }, uFlash: { value: 0 }, uSnow: { value: 0 }, uAspect: { value: 4 / 3 }, uIris: { value: new THREE.Vector3(0.5, 0.5, 2) } } })); this.quad.frustumCulled = false; this.flat.add(this.quad);
    this.show = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: this.out.texture, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); this.show.frustumCulled = false; this.last.add(this.show); this.last.background = new THREE.Color(0x000000);
    this.words.colorSpace = THREE.NoColorSpace;
    scene.traverse((o) => { o.frustumCulled = false; });
  }
  get map() { return this.out.texture; }

  /** A card between two scenes. The first line may be larger. */
  title(lines: string[], px = 33, small: string[] = []) {
    const key = `${lines.join('|')}#${px}#${small.join('|')}`; if (key === this.written) return; this.written = key;
    const c = (this.words.image as HTMLCanvasElement).getContext('2d')! as C, W = WIDE, H = HIGH, all = lines.length * px * 1.42 + small.length * 30 + (small.length ? 14 : 0); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0f0f0f'; c.fillRect(0, 0, W, H); c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(38, 38, W - 76, H - 76); c.lineWidth = 1.5; c.strokeRect(47, 47, W - 94, H - 94);
    for (const [x, y, a] of [[47, 47, 0], [W - 47, 47, Math.PI / 2], [W - 47, H - 47, Math.PI], [47, H - 47, -Math.PI / 2]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#0f0f0f'; c.fillRect(-12, -12, 40, 40); c.lineWidth = 2.5; c.beginPath(); c.arc(28, 28, 27, Math.PI, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(28, 28, 17, Math.PI, Math.PI * 1.5); c.stroke(); c.fillStyle = PAPER; c.beginPath(); c.arc(24, 24, 4.5, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = PAPER; c.textAlign = 'center'; c.textBaseline = 'middle'; let y = H / 2 - all / 2 + px * 0.71;
    for (const l of lines) { let q = px; c.font = `700 ${q}px ${SERIF}`; const m = c.measureText(l).width; if (m > W - 130) { q *= (W - 130) / m; c.font = `700 ${q}px ${SERIF}`; } c.fillText(l, W / 2, y); y += px * 1.42; }
    y += 6; c.font = `italic 600 23px ${SERIF}`; for (const l of small) { c.fillText(l, W / 2, y); y += 30; }
    this.words.needsUpdate = true;
  }

  /** Point the camera. `k` leans in from the tripod's own view to a close one. */
  aim(l: Lens, reel: Reel | null) {
    const { cam } = this; cam.position.set(l.x, l.y, l.z); cam.up.set(0, 1, 0); let j = 0;
    if (reel) for (const [s, w] of reel.log) { const u = reel.t - s; if (u >= 0 && u < 0.7) j += (w === 'down' ? 0.09 : w === 'thud' ? 0.02 : 0) * Math.exp(-u * 6) * Math.sin(u * 55); }
    cam.lookAt(l.to[0], l.to[1] + j, l.to[2]); cam.fov = l.fov; cam.updateProjectionMatrix();
  }
  /** Dust, by what the reel has written down. */
  settle(reel: Reel | null) {
    const at = (w: string) => { if (!reel) return -1; for (let i = reel.log.length - 1; i >= 0; i--) if (reel.log[i][1] === w && reel.t >= reel.log[i][0]) return reel.t - reel.log[i][0]; return -1; }, S = this.cast.star;
    this.dust[0].at(at('down'), 0.6, 0, 0, 1); const th = at('thud'); this.dust[1].at(th < 0 ? -1 : th * 1.6, S.x - (reel?.id === 'house' ? -0.6 : 0), 0, S.z, 0.55);
  }

  /** Take one picture. The world outside keeps its own light: everything that the shaders share is put back. */
  take(r: THREE.WebGLRenderer, withScene = true) {
    if (typeof r.render !== 'function' || !(r as { getRenderTarget?: unknown }).getRenderTarget) return;
    const { print, quad } = this, u = quad.material.uniforms, was = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, on = r.shadowMap.enabled, back = this.noon();
    u.uFrame.value = print.frame % 997; u.uCard.value = print.card; u.uFlash.value = print.flash; u.uSnow.value = print.snow; u.uIris.value.set(print.ix, print.iy, print.iris);
    try { if (withScene && print.card < 1) { r.shadowMap.autoUpdate = true; r.setRenderTarget(this.raw); r.render(this.scene, this.cam); } r.setRenderTarget(this.out); r.render(this.flat, this.eye); } finally { back(); r.setRenderTarget(was); r.shadowMap.autoUpdate = auto; r.shadowMap.enabled = on; }
    this.glow = (print.card > 0.5 ? 0.22 : 0.8) * Math.min(1, print.iris * 1.4);
  }
  /** The last picture as numbers from 0 to 1, bottom row first. */
  read(r: THREE.WebGLRenderer) { const h = new Uint16Array(WIDE * HIGH * 4), o = new Float32Array(h.length); r.readRenderTargetPixels(this.out, 0, 0, WIDE, HIGH, h); for (let i = 0; i < h.length; i += 4) o[i] = THREE.DataUtils.fromHalfFloat(h[i]); return o; }
  /** Fill the screen with it, black at the sides. */
  project(r: THREE.WebGLRenderer, aspect: number) { const m = this.show, a = 4 / 3; m.scale.set(Math.min(1, a / aspect), Math.min(1, aspect / a), 1); r.render(this.last, this.eye); }
  /** Bright, dry noon for a moment. */
  private noon() {
    const keep = [U.uNight, U.uWet, U.uSnow, U.uFall, U.uDeep, U.uRooms, U.uFallen] as { value: number }[], v = keep.map((k) => k.value), fog = U.uFog.value.clone(), beam = U.uBeamP.value.clone(); for (const k of keep) k.value = 0; U.uFog.value.set(1e6, 0); U.uBeamP.value.set(0, 0, 0, 0);
    return () => { keep.forEach((k, i) => { k.value = v[i]; }); U.uFog.value.copy(fog); U.uBeamP.value.copy(beam); };
  }
  /** Make the shaders ready before anybody waits for them. */
  async ready(r: THREE.WebGLRenderer) { if (typeof r.compileAsync !== 'function') return; const all: THREE.Object3D[] = []; this.scene.traverse((o) => { if (!o.visible) { all.push(o); o.visible = true; } }); const was = r.getRenderTarget(); try { r.setRenderTarget(this.raw); const p = r.compileAsync(this.scene, this.cam); r.setRenderTarget(this.out); const q = r.compileAsync(this.flat, this.eye); r.setRenderTarget(was); for (const o of all) o.visible = false; await Promise.all([p, q]); } catch (e) { console.warn('the film camera is not ready', e); } finally { r.setRenderTarget(was); } }
  dispose() { this.cast.dispose(); for (const d of this.dust) d.dispose(); for (const d of this.rest) d.dispose(); this.raw.dispose(); this.out.dispose(); this.words.dispose(); this.quad.geometry.dispose(); this.quad.material.dispose(); this.show.geometry.dispose(); this.show.material.dispose(); this.scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
}
const FENCE = 12;
