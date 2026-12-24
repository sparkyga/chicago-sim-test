import * as THREE from 'three';
import { decalMaterial, thinDepth, U } from '../render/materials';
import { Shape } from '../world/build/shape';
import { DISPLAY, M, paint, solid } from './art';
import type { Avatar } from './avatar';

/** Things a gesture brings along: made when it begins, moved after every picture of the figure, put away when it ends. */
export interface Gear { update(t: number, dt: number): void; done(): void }

const COLS = 12, ROWS = 7, N = (COLS + 1) * (ROWS + 1), WIDE = 1.16, HIGH = 0.76, STEP = 1 / 90;
let art: THREE.CanvasTexture | null = null;
/** White with a blue W, which reads the same from both sides. */
const picture = () => (art ??= paint(384, 252, (c, w, h) => { c.fillStyle = '#f7f5ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f4590'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `850 ${h * 0.98}px ${DISPLAY}`; c.fillText('W', w / 2, h * 0.54); }));

/** A flag held by its two upper corners: a net of points that fall, pull at each other, feel the wind and do not go through the one who holds it. Everything in the frame of the figure. */
export class Cloth implements Gear {
  readonly mesh: THREE.Mesh;
  private p = new Float32Array(N * 3); private was = new Float32Array(N * 3); private left = 0; private fresh = true; private size = 0; private clock = 0;
  private hold = [new THREE.Vector3(), new THREE.Vector3()]; private from = [new THREE.Vector3(), new THREE.Vector3()]; private gust = new THREE.Vector3();
  /** `open` says how far it has come out of the pocket, 0 to 1. */
  constructor(private A: Avatar, private open: (t: number) => number) {
    const uv = new Float32Array(N * 2), idx: number[] = [], g = new THREE.BufferGeometry();
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) { const k = j * (COLS + 1) + i; uv[k * 2] = i / COLS; uv[k * 2 + 1] = 1 - j / ROWS; if (i && j) idx.push(k - COLS - 2, k - 1, k, k - COLS - 2, k, k - COLS - 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = decalMaterial(picture(), 0.1, true);
    m.userData.own = true;
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.customDepthMaterial = thinDepth(); this.mesh.visible = false;
    A.root.add(this.mesh);
  }
  /** Where the fists are: the right hand of the figure has the first corner. */
  private fists() { for (const i of [0, 1] as const) { const h = this.A.hand(i); this.hold[i].set(0.012, -0.075, i ? 0.03 : -0.03).applyQuaternion(h.quaternion).add(h.position); } }

  update(t: number, dt: number) {
    const k = this.open(t);
    this.mesh.visible = k > 0.02;
    if (!this.mesh.visible) { this.fresh = true; return; }
    this.from[0].copy(this.hold[0]); this.from[1].copy(this.hold[1]); this.fists(); this.size = 0.12 + 0.88 * k;
    if (this.fresh) { this.fresh = false; this.left = 0; for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) { const e = (j * (COLS + 1) + i) * 3, u = i / COLS; for (let c = 0; c < 3; c++) { const a = c === 0 ? 'x' : c === 1 ? 'y' : 'z'; this.p[e + c] = this.hold[0][a] + (this.hold[1][a] - this.hold[0][a]) * u; } this.p[e + 1] -= (j / ROWS) * HIGH * this.size; } this.was.set(this.p); this.from[0].copy(this.hold[0]); this.from[1].copy(this.hold[1]); }
    // The wind of the city, seen from the figure; at least a breath of it.
    const w = U.uWind.value, a = this.A.root.rotation.y, c = Math.cos(a), s = Math.sin(a);
    this.gust.set(w.x * c - w.y * s, 0, w.x * s + w.y * c); if (this.gust.length() > 6) this.gust.setLength(6);
    this.gust.x = -0.5 - Math.abs(this.gust.x) * 0.6 - 7 * Math.max(0, 1 - Math.abs(t - 1.25) / 0.45); // it goes over the head and hangs down behind: the player looks from there
    this.left = Math.min(this.left + dt, 0.07);
    const n = Math.floor(this.left / STEP + 1e-6);
    for (let i = 1; i <= n; i++) this.step(i / n);
    this.left -= n * STEP;
    this.draw();
  }

  private step(k: number) {
    const { p, was, size } = this, W = COLS + 1, dx = (WIDE / COLS) * size, dy = (HIGH / ROWS) * size, h = STEP * STEP;
    this.clock += STEP;
    const T = this.clock, g = this.gust;
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) {
      const e = (j * W + i) * 3, u = i / COLS, v = j / ROWS;
      // Gusts run through the cloth from one side to the other.
      const q = 0.55 + 0.75 * Math.sin(T * 5.1 - u * 5 + v * 2) + 0.4 * Math.sin(T * 8.7 + u * 9 + v * 3), ax = g.x * q * 1.5 + 1.1 * Math.sin(T * 3.3 + u * 7), az = g.z * q * 0.8;
      const vx = (p[e] - was[e]) * 0.965, vy = (p[e + 1] - was[e + 1]) * 0.985, vz = (p[e + 2] - was[e + 2]) * 0.97;
      was[e] = p[e]; was[e + 1] = p[e + 1]; was[e + 2] = p[e + 2];
      p[e] += vx + ax * h; p[e + 1] += vy - 7.5 * h; p[e + 2] += vz + az * h;
    }
    const pin = () => { for (const [i, o] of [[0, 0], [COLS, 1]] as const) { const f = this.from[o], a = this.hold[o]; p[i * 3] = f.x + (a.x - f.x) * k; p[i * 3 + 1] = f.y + (a.y - f.y) * k; p[i * 3 + 2] = f.z + (a.z - f.z) * k; } };
    const pull = (a: number, b: number, l: number, give: number) => { const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (d < l * give) return; const m = (0.5 * (d - l)) / d; p[a] += x * m; p[a + 1] += y * m; p[a + 2] += z * m; p[b] -= x * m; p[b + 1] -= y * m; p[b + 2] -= z * m; };
    pin();
    for (let r = 0; r < 5; r++) {
      for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) {
        const e = (j * W + i) * 3;
        if (i < COLS) pull(e, e + 3, dx, 0.9); if (j < ROWS) pull(e, e + W * 3, dy, 0.9);
        if (i < COLS && j < ROWS) { const d = Math.hypot(dx, dy); pull(e, e + (W + 1) * 3, d, 1); pull(e + 3, e + W * 3, d, 1); }
      }
      pin();
    }
    this.body();
  }

  /** Head, trunk and hips push it aside. */
  private body() {
    const p = this.p, b = this.A.body.p, balls = BALLS;
    for (const [bone, up, r, ahead] of balls) {
      const o = bone * 3, X = b[o] + ahead, Y = b[o + 1] + up, Z = b[o + 2];
      for (let e = 0; e < p.length; e += 3) { const x = p[e] - X, y = (p[e + 1] - Y) * 0.9, z = (p[e + 2] - Z) * (bone === 4 ? 1 : 0.72), d = Math.sqrt(x * x + y * y + z * z); if (d < r && d > 1e-5) { const m = r / d; p[e] = X + x * m; p[e + 1] = Y + (y * m) / 0.9; p[e + 2] = Z + (z * m) / (bone === 4 ? 1 : 0.72); } }
    }
  }

  private draw() {
    const g = this.mesh.geometry, P = g.getAttribute('position') as THREE.BufferAttribute, Q = g.getAttribute('normal') as THREE.BufferAttribute, p = this.p, n = Q.array as Float32Array, W = COLS + 1;
    (P.array as Float32Array).set(p);
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) {
      const l = (j * W + Math.max(0, i - 1)) * 3, r = (j * W + Math.min(COLS, i + 1)) * 3, u = (Math.max(0, j - 1) * W + i) * 3, d = (Math.min(ROWS, j + 1) * W + i) * 3, e = (j * W + i) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, m = Math.sqrt(x * x + y * y + z * z) || 1;
      n[e] = x / m; n[e + 1] = y / m; n[e + 2] = z / m;
    }
    P.needsUpdate = Q.needsUpdate = true;
  }
  done() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.MeshLambertMaterial).dispose(); (this.mesh.customDepthMaterial as THREE.Material).dispose(); }
}
/** What the cloth runs into: bone, how far above it, radius, how far ahead. */
const BALLS: readonly (readonly [number, number, number, number])[] = [[4, 0.1, 0.155, 0], [2, 0.08, 0.17, 0], [1, 0.02, 0.165, 0], [0, -0.06, 0.17, 0]];

/** A phone, in the frame of a hand: it lies on the palm of the right one with its screen out. */
export function phone(screen = 0xbfe3f2) {
  const S = new Shape();
  S.box(0, 0, 0, 0.074, 0.15, 0.0085, 0x1b1d20, M.GLOSS); S.quad([-0.033, -0.07, -0.0048], [-0.033, 0.07, -0.0048], [0.033, 0.07, -0.0048], [0.033, -0.07, -0.0048], screen, M.LIT);
  S.box(-0.018, 0.052, 0.0055, 0.026, 0.028, 0.003, 0x2b2e32, M.GLOSS);
  const m = solid(S);
  m.position.set(0.004, -0.088, -0.034); m.rotation.set(0, 0, 0.1);
  return m;
}

/** Something that sits in one hand of the player for as long as `on` says. */
export function inHand(A: Avatar, o: THREE.Object3D, on: (t: number) => boolean, side: 0 | 1 = 0): Gear {
  o.visible = false; A.hand(side).add(o);
  return { update(t) { o.visible = on(t); }, done() { o.removeFromParent(); o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); } };
}
