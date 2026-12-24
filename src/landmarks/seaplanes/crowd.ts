import { PICTURE, STANDS } from '../../anim/company';
import * as THREE from 'three';
import { audio } from '../../core/audio';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { pylon } from '../../game/race/marks';
import { folk, People, type Person } from '../../render/people';
import type { Prism } from '../../world/collision';
import { Shape } from '../../world/build/shape';
import { onCourt } from '../volley/court';

/** The edge of the sand before the beach house. */
const ROWS: [number, number][] = [[2085, 545], [2140, 598], [2195, 640], [2250, 668], [2310, 680], [2370, 678]];
export const BEACH = { x: 2200, z: 640 };
/** The line a show is flown along, 125 m from the sand: its middle, the way along it to the right as the beach sees it, and the way out over the lake. */
export const SHOW = { x: 2275, z: 540, tx: 0.8, tz: 0.597, nx: 0.597, nz: -0.8 };
/** A place on the show ground: metres along the line, metres farther out. */
export const over = (s: number, d: number): [number, number] => [SHOW.x + SHOW.tx * s + SHOW.nx * d, SHOW.z + SHOW.tz * s + SHOW.nz * d];
/** Half the width of the gate of two pylons in the middle of the line. */
export const GATE = 11;

/** The two orange pylons on the water in the middle of the line. */
export function needle(g: Game) {
  const root = new THREE.Group(), m = solid(pylon(20, 0xf0691e));
  for (const k of [GATE, -GATE]) { const [x, z] = over(0, k), p = m.clone(); p.position.set(x, g.world.surface(x, z).y, z); root.add(p); }
  return root;
}

const N = 48;
/** Cameras that go off in the crowd. One draw. */
class Flashes {
  readonly points: THREE.Points; private at = new Float32Array(N * 3); private born = new Float32Array(N).fill(-9); private i = 0; private now = 0; private u = { uNow: { value: 0 }, uH: { value: 800 } }; private size = new THREE.Vector2();
  constructor() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.at, 3)); g.setAttribute('born', new THREE.BufferAttribute(this.born, 1));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ name: 'flashes', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: 'attribute float born; uniform float uNow, uH; varying float a; void main() { vec4 p = viewMatrix * vec4(position, 1.0); float t = uNow - born; a = t < 0.0 || t > 0.3 ? 0.0 : exp(-t * 14.0); gl_Position = projectionMatrix * p; gl_PointSize = a < 0.02 ? 0.0 : clamp(uH * projectionMatrix[1][1] * 0.9 / max(1.0, -p.z), uH * 0.012, uH * 0.09); }',
      fragmentShader: 'varying float a; void main() { vec2 q = abs(gl_PointCoord - 0.5) * 2.0; float d = length(q), s = pow(max(0.0, 1.0 - d), 3.0) + 0.6 * max(0.0, 1.0 - d) * smoothstep(0.12, 0.0, min(q.x, q.y)); if (s * a < 0.01) discard; gl_FragColor = vec4(vec3(1.0, 0.98, 0.94) * s * a * 1.6, 1.0);\n#include <colorspace_fragment>\n}' }));
    this.points.frustumCulled = false; this.points.renderOrder = 15; this.points.onBeforeRender = (r) => { this.u.uH.value = r.getDrawingBufferSize(this.size).y; };
  }
  pop(x: number, y: number, z: number) { const i = (this.i = (this.i + 1) % N); this.at.set([x, y, z], i * 3); this.born[i] = this.now; for (const k of ['position', 'born']) this.points.geometry.getAttribute(k).needsUpdate = true; }
  update(dt: number) { this.now += dt; this.u.uNow.value = this.now; }
  dispose() { this.points.removeFromParent(); this.points.geometry.dispose(); (this.points.material as THREE.Material).dispose(); }
}

/** People on the sand who have come to look up, with parasols, towels, and a small stage for whoever explains what one sees anyway. They clap, cheer and point, and turn with the plane. */
export class Crowd {
  readonly people = new People(150, 640, 30);
  private mood = 0; private calm: Person['mode'][] = []; private flashes = new Flashes(); private due = 0;
  /** What they look at: the heads follow it all the way, the bodies turn after it. */
  private eye = { x: SHOW.x, y: 30, z: SHOW.z }; private things = new THREE.Group(); private walls: Prism[] = [];
  /** Those who are taking a picture. */
  private snaps: { p: Person; t: number }[] = [];
  constructor(private g: Game) {
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, W = g.world, S = new Shape(), T = new Shape(), y = (x: number, z: number) => W.surface(x, z).y;
    /** A place on the sand: along the water's edge from the middle, and back from it. */
    const spot = (along: number, back: number): [number, number] => { let i = 2, s = along; for (; ;) { const [ax, az] = ROWS[i], [bx, bz] = ROWS[Math.max(0, Math.min(ROWS.length - 1, i + (s < 0 ? -1 : 1)))], l = Math.hypot(bx - ax, bz - az); if (l < 1 || Math.abs(s) <= l || (s < 0 ? i <= 1 : i >= ROWS.length - 2)) { const k = l < 1 ? 0 : Math.min(1, Math.abs(s) / l), x = ax + (bx - ax) * k, z = az + (bz - az) * k; return [x - SHOW.nx * back, z - SHOW.nz * back]; } s -= Math.sign(s) * l; i += Math.sign(s); } };
    const open = (x: number, z: number, r = 0.4) => { const h = y(x, z); if (W.surface(x, z).water || onCourt(x, z, 2)) return false; const q = W.collision.resolve(x, z, h + 0.2, h + 1.6, r, 0); return !q.hx && !q.hz; };
    for (let i = 0; i < 190 && this.people.all.length < 146; i++) {
      const gauss = (rnd() + rnd() + rnd() - 1.5) * 1.35, [x, z] = spot(gauss * 95, 3 + rnd() ** 1.5 * 27);
      if (!open(x, z) || Math.hypot(x - 2178, z - 667) < 6) continue;
      const sits = rnd() < 0.36, mode: Person['mode'] = rnd() < 0.12 ? 'phone' : rnd() < 0.2 ? 'point' : 'stand';
      this.calm.push(sits ? 'crouch' : mode);
      this.people.add({ x, y: y(x, z), z, yaw: -0.8 + rnd() * 0.8, mode: this.calm.at(-1)!, folk: folk(rnd), scale: rnd() < 0.14 ? 0.72 : 0.94 + rnd() * 0.12 });
    }
    const C = [0xe4002b, 0x2f7fd0, 0xf2b84b, 0x3f8f5b, 0xf0691e, 0x8fcbe8, 0xd9488b], pick = () => C[Math.floor(rnd() * C.length)];
    for (let i = 0; i < 26; i++) {
      const [x, z] = spot((rnd() - 0.5) * 230, 7 + rnd() * 24), h = y(x, z), c = pick(), r = 1.25 + rnd() * 0.3; if (!open(x, z, 1.4) || Math.hypot(x - 2178, z - 667) < 9) continue;
      S.tube([[x, h - 0.2, z], [x + 0.12, h + 2.2, z]], [0.022, 0.022], 6, 0xe9e6dd);
      for (let k = 0; k < 8; k++) { const p = (q: number) => [x + 0.12 + Math.cos((q / 8) * 6.28319) * r, h + 1.78, z + Math.sin((q / 8) * 6.28319) * r]; T.quad(p(k + 1), p(k), [x + 0.12, h + 2.26, z], [x + 0.12, h + 2.26, z], k % 2 ? c : 0xf7f5ee, M.FABRIC); }
    }
    for (let i = 0; i < 46; i++) { const [x, z] = spot((rnd() - 0.5) * 240, 4 + rnd() * 26), h = y(x, z) + 0.035, a = 0.9 + (rnd() - 0.5) * 0.7, c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number) => [x + u * c + v * s, h, z - u * s + v * c]; if (open(x, z, 0.8)) S.quad(P(-0.95, 0.45), P(0.95, 0.45), P(0.95, -0.45), P(-0.95, -0.45), pick(), M.FABRIC); }
    this.stage(S, T, y);
    this.things.add(solid(S), solid(T, true), needle(g));
    g.stage.scene.add(this.people.root, this.things, this.flashes.points);
    if (this.walls.length) W.collision.add({ prisms: this.walls, segs: [], posts: [] });
  }
  /** Boards, an awning, two stacks of loudspeakers, and a banner with the only advice there is. */
  private stage(S: Shape, T: Shape, y: (x: number, z: number) => number) {
    const X = 2178, Z = 667, h = y(X, Z), a = Math.atan2(-SHOW.nz, SHOW.nx), c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number): [number, number] => [X + u * c + v * s, Z - u * s + v * c], box = (u0: number, v0: number, u1: number, v1: number, top: number) => { const r = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], xs = r.map((q) => q[0]), zs = r.map((q) => q[1]); this.walls.push({ minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs), z0: h - 0.5, z1: h + top, rings: [new Float32Array(r.flat())], style: -1 }); };
    for (const Q of [S, T]) Q.at(X, h, Z, a);
    S.box(0, 0.35, 0, 3, 0.7, 6, 0xb08a5f, M.BOARDS); S.box(1.52, 0.35, 0, 0.03, 0.56, 5.9, 0xc4202c); box(-1.5, -3, 1.5, 3, 0.8);
    for (const u of [-1.35, 1.35]) for (const v of [-2.85, 2.85]) S.tube([[u, 0.7, v], [u, u > 0 ? 3.5 : 3.05, v]], [0.045, 0.045], 8, 0xe9e6dd);
    for (let i = 0; i < 12; i++) { const v = -3.1 + (i * 6.2) / 12, w = v + 6.2 / 12; T.quad([-1.6, 3.02, w], [1.7, 3.56, w], [1.7, 3.56, v], [-1.6, 3.02, v], i % 2 ? 0xe4002b : 0xf7f5ee, M.FABRIC); T.quad([1.7, 3.26, v], [1.7, 3.26, w], [1.7, 3.56, w], [1.7, 3.56, v], i % 2 ? 0xe4002b : 0xf7f5ee, M.FABRIC); }
    for (const v of [-4.6, 4.6]) { for (let i = 0; i < 4; i++) { S.box(0.7, 0.45 + i * 0.86, v, 0.7, 0.8, 0.9, 0x1d2124); for (const q of [0.2, -0.17]) S.disc(1.055, 0.45 + i * 0.86 + q, v, q > 0 ? 0.13 : 0.2, 14, 0x3b4145); } box(0.3, v - 0.5, 1.1, v + 0.5, 3.5); }
    S.tube([[1.1, 0.7, 0.4], [1.1, 1.75, 0.4]], [0.016, 0.016], 6, 0x59636a); S.ball(1.13, 1.79, 0.4, 0.05, 0.05, 0.05, 8, 0x1d2124);
    // Pennants from the awning to two poles.
    for (const k of [1, -1]) { const A = [1.6, 3.5, k * 3.1], B = [1.6, 4.4, k * 21], n = 22; S.tube([[1.6, 0, k * 21], [1.6, 4.5, k * 21]], [0.05, 0.035], 8, 0xe9e6dd); for (let i = 0; i < n; i++) { const p = (f: number) => [1.6, A[1] + (B[1] - A[1]) * f - Math.sin(f * Math.PI) * 0.9, A[2] + (B[2] - A[2]) * f], q = p(i / n), r = p((i + 0.8) / n), t = p((i + 0.4) / n); T.quad(q, r, [t[0], t[1] - 0.42, t[2]], q, [0xe4002b, 0x8fcbe8, 0xf7f5ee, 0xf2b84b][i % 4], M.FABRIC); } }
    for (const Q of [S, T]) Q.at(0, 0, 0, 0);
    const [bx, bz] = at(1.78, 0), art = paint(768, 150, (q, w, e) => { q.fillStyle = '#1f5f8f'; q.fillRect(0, 0, w, e); q.fillStyle = '#f7f5ee'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `850 118px ${DISPLAY}`; q.fillText('LOOK UP', w / 2, e / 2 + 8); });
    for (const k of [0, Math.PI]) { const sign = panel(art, 4.6, 0.9, 0.2); sign.position.set(bx, h + 4.15, bz); sign.rotation.y = a + k; sign.translateX(0.02); this.things.add(sign); }
    const [px, pz] = at(0.75, 0.4), who = this.people.add({ x: px, y: h + 0.7, z: pz, yaw: a - Math.PI / 2, mode: 'stand', folk: folk(() => 0.37) }); who.scale = 1; this.calm[this.people.all.length - 1] = 'point';
  }

  /** How pleased they are, 0 to 1: it adds up and wears off. */
  cheer(k: number) { this.mood = Math.min(1, this.mood + k); const n = audio.near(BEACH.x, BEACH.z, 520); if (k > 0.25) audio.play('cheer', (0.35 + 0.65 * k) * n); else audio.play('clap', 0.6 * n); }
  aww() { audio.play('aww', 0.8 * audio.near(BEACH.x, BEACH.z, 420)); this.mood *= 0.4; }
  /** `at` is what they look at. */
  update(dt: number, at: { x: number; y: number; z: number } | null) {
    this.mood = Math.max(0, this.mood - dt * 0.2);
    if (at) { this.eye.x = at.x; this.eye.y = at.y + 1.5; this.eye.z = at.z; }
    const c = this.g.stage.camera.position, all = this.people.all;
    this.people.root.visible = Math.hypot(c.x - BEACH.x, c.z - BEACH.z) < 760;
    this.flashes.update(dt);
    if (!this.people.root.visible) return;
    // Somebody always takes a picture, and everybody does when something happens.
    if ((this.due -= dt * (0.7 + 22 * this.mood)) < 0) { this.due = 0.4 + Math.random(); const p = all[Math.floor(Math.random() * all.length)]; this.flashes.pop(p.x, p.y + (p.mode === 'crouch' ? 1.05 : 1.6), p.z); if (p.mode === 'stand' && !p.over) { p.over = STANDS.picture(); p.prop = 'phone'; this.snaps.push({ p, t: PICTURE }); } }
    for (let k = this.snaps.length - 1; k >= 0; k--) { const s = this.snaps[k]; if ((s.t -= dt) < 0 || s.p.mode !== 'stand') { s.p.over = null; s.p.prop = null; this.snaps.splice(k, 1); } }
    all.forEach((p, i) => {
      if (at) { p.look = this.eye; let d = Math.atan2(p.x - this.eye.x, p.z - this.eye.z) - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * Math.min(1, dt * 2.4); }
      const k = (i * 0.618) % 1; p.mode = this.mood > 0.12 + k * 0.7 ? (['cheer', 'clap', 'cheer', 'wave', 'clap'] as const)[i % 5] : this.calm[i];
    });
    this.people.update(c);
  }
  dispose() {
    if (this.walls.length) this.g.world.collision.remove({ prisms: this.walls, segs: [], posts: [] });
    this.people.root.removeFromParent(); this.people.dispose(); this.flashes.dispose(); this.things.removeFromParent();
    this.things.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.MeshLambertMaterial; if (m.userData.own) { m.map?.dispose(); m.dispose(); } } });
  }
}
