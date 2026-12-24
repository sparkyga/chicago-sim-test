import * as THREE from 'three';
import { DISPLAY, M, paint, panel, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { snowAt } from '../../render/materials';
import { folk, People, type Person } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { dice } from '../shows/kit';
import { SWEPT } from '../lawn/kit';
import { crate } from './box';
import { AIR, CORNERS, DOG, matOf, OPEN, WAY, type Door, type Throw } from './rules';

/** Everything the round puts into Old Town for as long as somebody rides it: mats and lamps before 24 doors, three open ones, the papers in the air, chalk on the corners, ice. */

const { sin, cos, min, max, PI, hypot, atan2 } = Math;
/** The bundle, and the bike beside it; both face east along Eugenie Street. And where the ride begins, in the lane. */
export const BUNDLE = { x: 951.2, z: 786.7 }, BIKE = { x: 953.5, z: 786.7 }, START = { x: 951, z: 795.6, yaw: -PI / 2 };

/** The doors as they were when this was written, as x, z, the way out, the place on the way, the side and the metres to the door. The houses decide: `Street` moves each to the nearest real door as soon as its block is there. */
export const DOORS: readonly Door[] = [
  [981.4, 805.5, 0, -1, 38, 1, 10.6], [1011.8, 808.4, 0, -1, 69, 1, 13.7], [1035.3, 808.6, 0, -1, 92, 1, 14.0], [1052.1, 735.8, -1, 0, 159, 1, 10.1], [1051.7, 711.1, -1, 0, 184, 1, 10.3], [1051.7, 684.4, -1, 0, 211, 1, 10.9],
  [1050.7, 651.7, -1, 0, 243, 1, 10.6], [1021.6, 638.0, 0, 1, 267, 1, 8.4], [984.0, 640.8, 0, 1, 305, 1, 6.1], [928.3, 630.8, 1, 0, 367, -1, 10.3], [946.3, 595.7, -1, 0, 402, 1, 8.8], [983.3, 588.7, 0, -1, 462, 1, 6.6],
  [1010.2, 593.9, 0, -1, 488, 1, 12.0], [1032.2, 592.4, 0, -1, 510, 1, 11.0], [1058.5, 590.3, 0, -1, 537, 1, 9.3], [1080.9, 573.7, 0, 1, 560, -1, 6.9], [1088.3, 620.4, 1, 0, 616, 1, 9.7], [1112.8, 671.4, -1, 0, 667, -1, 13.5],
  [1089.4, 699.5, 1, 0, 695, 1, 10.5], [1114.7, 701.2, 0, 1, 722, -1, 10.2], [1143.1, 700.4, 0, 1, 750, -1, 10.5], [1174.0, 698.0, 0, 1, 781, -1, 12.2], [1169.4, 725.8, 1, 0, 803, 1, 10.9], [1170.3, 776.6, 1, 0, 853, 1, 10.6],
].map(([x, z, nx, nz, s, side, w]) => ({ x, z, nx, nz, s, side: side as 1 | -1, w }));

/** The front doors of the houses that are loaded, as x, z, angle out. */
export function doorsNear(g: Game): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (const c of g.world.chunks.values()) { const d = c.doors; if (d && c.x0 < 1230 && c.x0 > 700 && c.z0 < 830 && c.z0 > 300) for (let i = 0; i < d.length; i += 4) out.push([c.x0 + d[i], c.z0 + d[i + 1], d[i + 2]]); }
  return out;
}

/** A paper, rolled up with a rubber band: along x, 0.34 m. */
function rolled(): Shape {
  const s = new Shape(); s.tube([[-0.17, 0, 0], [0.17, 0, 0]], [0.034, 0.034], 9, 0xe9e0ca); s.tube([[-0.014, 0, 0], [0.014, 0, 0]], [0.0365, 0.0365], 9, 0xb8402c);
  for (const x of [-0.171, 0.171]) for (const r of [0.024, 0.012]) s.disc(x, 0, 0, r, 8, r > 0.02 ? 0x8b8475 : 0xe9e0ca, 0, x > 0 ? 1 : -1);
  for (let i = 0; i < 4; i++) s.box(-0.09 + (i % 2) * 0.18, 0.029 - (i > 1 ? 0.004 : 0), i > 1 ? 0.018 : 0, 0.1, 0.008, 0.012, 0x4b463d);
  return s;
}
/** The bundle: folded papers with string round it, or half of it gone. */
export function bundle(tied: boolean): THREE.Mesh {
  const s = new Shape(), r = dice(7), n = tied ? 13 : 6;
  for (let i = 0; i < n; i++) crate(s, (r() - 0.5) * 0.02, i * 0.028, (r() - 0.5) * 0.02, 0.42, 0.027, 0.32, i % 2 ? 0xe4dac3 : 0xd9ceb5);
  const y = n * 0.028; crate(s, 0, y, 0.03, 0.4, 0.002, 0.2, 0xece4d0); crate(s, 0, y + 0.002, -0.1, 0.36, 0.002, 0.045, 0x2a2622); crate(s, -0.08, y + 0.002, 0.03, 0.17, 0.002, 0.13, 0x8d8676); for (let i = 0; i < 5; i++) crate(s, 0.1, y + 0.002, -0.02 + i * 0.025, 0.15, 0.002, 0.008, 0x6d675b);
  if (tied) { for (const [a, b] of [[0.435, 0.012], [0.012, 0.335]]) { crate(s, 0, -0.002, 0, a, y + 0.008, b, 0xb08a52); } s.ball(0, y + 0.012, 0, 0.022, 0.012, 0.022, 7, 0xb08a52); } else s.tube([[0.26, 0.006, 0.1], [0.36, 0.006, 0.02], [0.3, 0.006, -0.14], [0.42, 0.006, -0.2]], [0.006, 0.006, 0.006, 0.006], 5, 0xb08a52);
  return solid(s);
}
/** What sticks out of the basket. One child for each, so that they can go one by one. */
export function load(n: number): THREE.Group {
  const g = new THREE.Group(), geo = solid(rolled()), r = dice(11);
  geo.geometry.userData.shared = false;
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo.geometry, geo.material); m.castShadow = true; m.position.set(0.12 + (i % 3) * 0.075, 0.2 + Math.floor(i / 12) * 0.05, -0.125 + (Math.floor(i / 3) % 4) * 0.083); m.rotation.set((r() - 0.5) * 0.3, r() * 6, PI / 2 + (r() - 0.5) * 0.28); g.add(m); }
  return g;
}

interface Flying { i: number; t: number; far: boolean; from: THREE.Vector3; to: THREE.Vector3; hit: Throw; yaw: number; spin: number; land: () => void; state: 'air' | 'down' | 'in' | 'gone'; vx: number; vz: number; stuck: boolean; ground: number }

export class Street {
  readonly root = new THREE.Group();
  readonly doors: Door[] = DOORS.map((d) => ({ ...d }));
  /** The height of each mat, or NaN while its block is not there. */
  readonly y = DOORS.map(() => NaN);
  private mats: THREE.InstancedMesh; private lamps: THREE.InstancedMesh; private rolls: THREE.InstancedMesh;
  private lit = DOORS.map(() => true); private flying: Flying[] = []; private used = 0; private look = 0;
  private people = new People(OPEN.length); private who = new Map<number, Person>();
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private one = new THREE.Vector3(1, 1, 1); private p = new THREE.Vector3();
  /** Middle of the ice in front of 14, once it is known, and only in winter. */
  ice: { x: number; z: number; r: number } | null = null;

  constructor(private g: Game, papers: number, private winter: boolean) {
    const mat = new Shape(), lamp = new Shape(), make = (s: Shape, n: number) => { const a = solid(s), m = new THREE.InstancedMesh(a.geometry, SWEPT, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; return m; };
    // Along z lies the house front, +x is out of the door.
    crate(mat, 0, 0.004, 0, 0.78, 0.022, 1.6, 0x7a4a26, M.FABRIC); crate(mat, 0, 0.026, 0, 0.62, 0.004, 1.42, 0xd8b06a, M.FABRIC); crate(mat, 0, 0.03, 0, 0.5, 0.003, 1.28, 0x7a4a26, M.FABRIC); for (const z of [-0.36, 0, 0.36]) crate(mat, 0, 0.033, z, 0.26, 0.003, 0.2, 0xd8b06a, M.FABRIC);
    lamp.box(-0.02, 0.4, 0, 0.06, 0.07, 0.07, 0x23272a); lamp.box(0.07, 0.42, 0, 0.2, 0.025, 0.025, 0x23272a); lamp.cyl(0.18, 0, 0.34, 0.41, 0.17, 0.04, 8, 0x23272a); lamp.cyl(0.18, 0, 0.0, 0.34, 0.095, 0.14, 8, 0xffd27a, M.LIT); lamp.cyl(0.18, 0, -0.03, 0.0, 0.07, 0.1, 8, 0x23272a);
    this.mats = make(mat, DOORS.length); this.lamps = make(lamp, DOORS.length); this.rolls = make(rolled(), papers); this.lamps.castShadow = false;
    this.m.makeScale(0, 0, 0); for (const k of [this.mats, this.lamps, this.rolls]) for (let i = 0; i < k.count; i++) k.setMatrixAt(i, this.m);
    this.root.add(this.mats, this.lamps, this.rolls, this.people.root);
    this.root.name = 'echo-street'; this.settle(); g.stage.scene.add(this.root);
  }

  /** Theo has chalked the way: large arrows before the corners, and at every door a small one that points at it. Drawn again when another block has come in. */
  private marks: THREE.Mesh | null = null;
  private chalk() {
    const s = new Shape(), W = this.g.world, C = 0xf3efe2, ready = (x: number, z: number) => W.isReady(x, z, 4), flat = (l: [number, number][]) => { const v = l.map(([x, z]) => [x, W.surface(x, z).y + 0.035, z]); for (let i = 1; i < v.length - 1; i++) { s.tri(v[0], v[i], v[i + 1], C); s.tri(v[0], v[i + 1], v[i], C); } };
    for (const c of CORNERS) {
      const [bx, bz] = WAY.at(c), a = WAY.dir(c - 6), b = WAY.dir(c + 6), n: [number, number] = [-a[1], a[0]], t = Math.sign(a[0] * b[1] - a[1] * b[0]) || 1, K = 1.75, at = (f: number, r: number): [number, number] => [bx - a[0] * (15 - f * K) + n[0] * (r * t * K + 0.4), bz - a[1] * (15 - f * K) + n[1] * (r * t * K + 0.4)];
      if (!ready(...at(0, 0))) continue;
      flat([at(0, -0.17), at(0, 0.17), at(2.2, 0.17), at(2.2, -0.17)]); flat([at(2.2, -0.17), at(2.2, 1), at(2.54, 1), at(2.54, -0.17)]); flat([at(1.8, 0.95), at(2.37, 1.75), at(2.94, 0.95)]);
    }
    this.doors.forEach((d, i) => {
      if (Number.isNaN(this.y[i])) return;
      const q = WAY.near(d.x, d.z).s, [x, z] = WAY.at(q), [ux, uz] = WAY.dir(q), at = (f: number, r: number): [number, number] => [x + ux * f - uz * r * d.side, z + uz * f + ux * r * d.side];
      flat([at(-0.2, 0.3), at(0.2, 0.3), at(0.2, 1.65), at(-0.2, 1.65)]); flat([at(-0.85, 1.6), at(0, 2.8), at(0.85, 1.6)]);
    });
    const [x, z] = WAY.p[0]; for (let i = 0; i < 6; i++) flat([[x + 10, z - 3 + i], [x + 10.45, z - 3 + i], [x + 10.45, z - 2.5 + i], [x + 10, z - 2.5 + i]]);
    const m = solid(s); m.material = SWEPT; m.castShadow = false; this.marks?.geometry.dispose(); this.marks?.removeFromParent(); this.marks = m; this.root.add(m);
  }

  /** Doors whose block has come in since: find the real one, put the mat, the lamp and whoever waits there. */
  private settle() {
    const { g } = this, W = g.world; if (this.y.every((v) => !Number.isNaN(v))) return;
    const real = doorsNear(g); let news = false;
    this.doors.forEach((d, i) => {
      if (!Number.isNaN(this.y[i]) || !W.isReady(d.x, d.z, 6)) return;
      let best: [number, number, number] | null = null, near = 7;
      for (const q of real) { const k = hypot(q[0] - d.x, q[1] - d.z); if (k < near && cos(q[2]) * d.nx - sin(q[2]) * d.nz > 0.9) { near = k; best = q; } }
      if (best) { d.x = best[0]; d.z = best[1]; d.nx = cos(best[2]); d.nz = -sin(best[2]); }
      const [x, z] = matOf(d), low = W.surface(x, z).y, y = W.floor(x, z, low + 2.4).y; this.y[i] = y; news = true;
      const a = atan2(-d.nz, d.nx); this.e.set(0, a, 0); this.q.setFromEuler(this.e);
      this.mats.setMatrixAt(i, this.m.compose(this.p.set(x, y, z), this.q, this.one)); this.mats.instanceMatrix.needsUpdate = true;
      this.hang(i, true);
      if (OPEN.includes(i)) this.open(d, y, a, i);
      if (i === DOG) this.fourteen(d, y, a);
    });
    if (news) { this.glow(); this.chalk(); }
  }
  private hang(i: number, on: boolean) {
    const d = this.doors[i], y = this.y[i], a = atan2(-d.nz, d.nx); this.e.set(0, a, 0); this.q.setFromEuler(this.e); this.lit[i] = on;
    // The lamp hangs to the right of the door. Out it is gone from the picture but for its bracket, which nobody misses.
    this.lamps.setMatrixAt(i, this.m.compose(this.p.set(d.x + d.nx * 0.07 - d.nz * 0.78, y + 1.95, d.z + d.nz * 0.07 + d.nx * 0.78), this.q, on ? this.one : new THREE.Vector3(0, 0, 0))); this.lamps.instanceMatrix.needsUpdate = true;
  }
  private glow() { const l: number[] = []; this.doors.forEach((d, i) => { if (this.lit[i] && !Number.isNaN(this.y[i])) l.push(d.x + d.nx * 0.24 - d.nz * 0.78, this.y[i] + 2.1, d.z + d.nz * 0.24 + d.nx * 0.78); }); this.g.world.halos.remove(-606); this.g.world.halos.add(-606, l); }
  /** The paper is there: the lamp goes out. */
  out(i: number) { if (this.lit[i]) { this.hang(i, false); this.glow(); } }

  /** An open door: a hall with a light in it, and somebody who got up for the paper. */
  private open(d: Door, y: number, a: number, i: number) {
    const hall = paint(200, 420, (c, w, h) => {
      c.fillStyle = '#5b3a22'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h * 0.24, 8, w / 2, h * 0.35, h * 0.7); g.addColorStop(0, '#fff1c4'); g.addColorStop(0.35, '#e8b56a'); g.addColorStop(1, '#6b4022'); c.fillStyle = g; c.fillRect(12, 10, w - 24, h - 10);
      c.fillStyle = '#7d4d28'; c.beginPath(); c.moveTo(12, h); c.lineTo(66, h * 0.7); c.lineTo(w - 66, h * 0.7); c.lineTo(w - 12, h); c.fill(); c.fillStyle = '#a8322a'; c.beginPath(); c.moveTo(52, h); c.lineTo(80, h * 0.7); c.lineTo(w - 80, h * 0.7); c.lineTo(w - 52, h); c.fill();
      c.strokeStyle = '#7b4a26'; c.lineWidth = 2; c.strokeRect(66, h * 0.16, w - 132, h * 0.54); for (const x of [[12, 10, 66, h * 0.16], [w - 12, 10, w - 66, h * 0.16]]) { c.beginPath(); c.moveTo(x[0], x[1]); c.lineTo(x[2], x[3]); c.stroke(); }
      c.fillStyle = '#3c2616'; c.fillRect(82, h * 0.36, w - 164, h * 0.34); c.fillStyle = '#fff8dd'; c.beginPath(); c.arc(w / 2, h * 0.21, 9, 0, 7); c.fill();
      c.fillStyle = '#4a2f1c'; c.fillRect(0, 0, 12, h); c.fillRect(w - 12, 0, 12, h); c.fillRect(0, 0, w, 10);
    }), p = panel(hall, 1.02, 2.14, 0.9), leaf = new Shape();
    p.position.set(d.x + d.nx * 0.05, y + 1.07, d.z + d.nz * 0.05); p.rotation.y = a; this.root.add(p);
    crate(leaf, 0.24, 0, 0, 0.5, 2.1, 0.05, 0x2f5747); crate(leaf, 0.24, 1.1, 0.03, 0.34, 0.8, 0.012, 0x3b6b58); crate(leaf, 0.24, 0.16, 0.03, 0.34, 0.72, 0.012, 0x3b6b58); leaf.ball(0.43, 1.0, 0.05, 0.025, 0.025, 0.025, 7, 0xc9a24a, M.GLOSS);
    const l = solid(leaf); l.position.set(d.x + d.nx * 0.05 + d.nz * 0.53, y, d.z + d.nz * 0.05 - d.nx * 0.53); l.rotation.y = a + 0.35; this.root.add(l);
    const f = folk(dice(90 + i)); this.who.set(i, this.people.add({ x: d.x + d.nx * 0.5 + d.nz * 0.72, y, z: d.z + d.nz * 0.5 - d.nx * 0.72, yaw: atan2(-d.nx, -d.nz), folk: { ...f, wear: 0 }, lives: true, mode: 'stand' }));
  }
  /** Number 14: a plate, a sign about the dog, and in winter ice on the street. */
  private fourteen(d: Door, y: number, a: number) {
    const art = paint(256, 256, (c, w) => { c.fillStyle = '#17324a'; c.fillRect(0, 0, w, 150); c.fillStyle = '#f4efe0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `850 138px ${DISPLAY}`; c.fillText('14', w / 2, 82); c.fillStyle = '#e9ddc0'; c.fillRect(0, 160, w, 96); c.fillStyle = '#2a211a'; c.font = `750 40px ${DISPLAY}`; c.fillText('THE DOG', w / 2, 190); c.fillText('IS FINE', w / 2, 230); }), p = panel(art, 0.44, 0.44, 0.35);
    p.position.set(d.x + d.nx * 0.06 + d.nz * 0.86, y + 1.62, d.z + d.nz * 0.06 - d.nx * 0.86); p.rotation.y = a; this.root.add(p);
    if (!this.winter) return;
    const [x, z] = WAY.at(d.s), r = 2.6, W = this.g.world, s = new Shape(), n = 22, ring = Array.from({ length: n }, (_, i) => { const b = (i / n) * PI * 2, k = r * (1 + 0.16 * sin(b * 3 + 1) + 0.09 * sin(b * 5)); return [x + cos(b) * k, 0, z + sin(b) * k * 1.25]; });
    for (const v of ring) v[1] = W.surface(v[0], v[2]).y + 0.03; const mid = [x, W.surface(x, z).y + 0.034, z];
    for (let i = 0; i < n; i++) s.tri(mid, ring[(i + 1) % n], ring[i], i % 3 ? 0xb9d6e2 : 0xcfe4ec, M.GLOSS);
    const m = solid(s); m.material = SWEPT; m.castShadow = false; this.root.add(m); this.ice = { x, z, r: r + 0.4 };
  }

  /** A pane with a hole in it, and the light behind it that goes on. */
  broken(t: Throw) {
    const d = this.doors[t.door], y = this.y[t.door], seed = dice(1 + this.used * 7), art = paint(200, 260, (c, w, h) => {
      c.fillStyle = '#e6dfcf'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd685'; c.fillRect(12, 12, w - 24, h - 24); c.fillStyle = '#f0b75c'; c.fillRect(12, h * 0.6, w - 24, h * 0.4 - 12); c.fillStyle = '#e6dfcf'; c.fillRect(12, h / 2 - 5, w - 24, 10);
      const x = w * 0.5, Y = h * 0.28; c.fillStyle = '#21170f'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, k = i % 2 ? 13 + seed() * 10 : 30 + seed() * 24; c.lineTo(x + cos(a) * k, Y + sin(a) * k * 0.9); } c.fill(); c.strokeStyle = '#fff8e8'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const a = i * 0.7 + seed(); c.beginPath(); c.moveTo(x + cos(a) * 26, Y + sin(a) * 24); c.lineTo(x + cos(a) * 92, Y + sin(a) * 66); c.stroke(); }
    }), p = panel(art, 0.92, 1.2, 1); p.position.set(d.x + d.nx * 0.09 - d.nz * t.off, y + 1.5, d.z + d.nz * 0.09 + d.nx * t.off); p.rotation.y = atan2(-d.nz, d.nx); this.root.add(p);
  }

  /** A paper leaves the hand. `land` runs when it comes down. */
  fly(from: THREE.Vector3, hit: Throw, far: boolean, vx: number, vz: number, land: () => void) {
    const { g } = this, W = g.world, d = hit.door < 0 ? null : this.doors[hit.door], onto = hit.fate === 'mat' || hit.fate === 'hall', wall = hit.fate === 'window' || hit.fate === 'wall', base = d && !Number.isNaN(this.y[hit.door]) ? this.y[hit.door] : 0, low = W.surface(hit.x, hit.z).y;
    // On the steps it lies as high as the steps are there.
    const y = onto ? base + 0.07 : wall ? base + 1.75 : W.floor(hit.x, hit.z, Math.max(low, base) + 0.6).y + 0.04;
    this.flying.push({ i: this.used++ % this.rolls.count, t: 0, far, from: from.clone(), to: new THREE.Vector3(hit.x, y, hit.z), hit, yaw: atan2(-vz, vx), spin: (this.used % 2 ? 1 : -1) * 15, land, state: 'air', vx, vz, stuck: false, ground: low + 0.04 });
  }
  /** Where the paper is that was thrown last, for the camera and the suite. */
  get inAir() { return this.flying.some((f) => f.state === 'air'); }

  update(dt: number) {
    const { g } = this, cam = g.stage.camera.position;
    if ((this.look -= dt) <= 0) { this.look = 0.5; this.settle(); }
    for (const f of this.flying) {
      if (f.state === 'gone') continue;
      const was = f.t; f.t += dt; const k = min(1, f.t / AIR), rise = f.far ? 1.35 : 0.95;
      if (f.state === 'air') {
        this.p.lerpVectors(f.from, f.to, k); this.p.y += 4 * rise * k * (1 - k);
        this.e.set(0, f.yaw + f.spin * f.t, 0.25 * sin(f.t * 9)); this.one.setScalar(1);
        if (k >= 1) { f.state = f.hit.fate === 'hall' ? 'in' : 'down'; f.t = 0; f.stuck = f.hit.fate === 'lawn' && snowAt(f.to.x, f.to.z) > 0.3; f.land(); }
      } else if (f.state === 'in') { // down the hall
        const d = this.doors[f.hit.door], u = min(1, f.t / 0.32); this.p.set(f.to.x - d.nx * u * 0.62, f.to.y, f.to.z - d.nz * u * 0.62); this.e.set(0, f.yaw + f.spin * (AIR + f.t * 0.6), 0); this.one.setScalar(max(0, 1 - max(0, u - 0.75) * 4)); if (u >= 1) f.state = 'gone';
      } else {
        if (was > 0.9) continue; // it lies
        const u = min(1, f.t / 0.42), wall = f.hit.fate === 'window' || f.hit.fate === 'wall', d = f.hit.door < 0 ? null : this.doors[f.hit.door];
        if (f.hit.fate === 'window') { this.one.setScalar(0); }
        else if (wall && d) { this.p.set(f.to.x + d.nx * 0.5 * u, f.to.y + (f.ground - f.to.y) * u * u, f.to.z + d.nz * 0.5 * u); this.e.set(0, f.yaw + f.spin * AIR + u * 2, 0); this.one.setScalar(1); }
        else if (f.stuck) { this.p.set(f.to.x, f.to.y + 0.1, f.to.z); this.e.set(0, f.yaw, PI / 2 - 0.25 + 0.2 * Math.exp(-7 * f.t) * sin(f.t * 34)); this.one.setScalar(1); }
        else { const slide = 0.05 * (1 - (1 - u) * (1 - u)); this.p.set(f.to.x + f.vx * slide * 0.6, f.to.y + 0.1 * Math.abs(sin(u * PI)) * (1 - u), f.to.z + f.vz * slide * 0.6); this.e.set(0, f.yaw + f.spin * (AIR + 0.08 * (1 - (1 - u) * (1 - u))), 0); this.one.setScalar(1); }
      }
      this.q.setFromEuler(this.e); this.rolls.setMatrixAt(f.i, this.m.compose(this.p, this.q, this.one)); this.rolls.instanceMatrix.needsUpdate = true; this.one.setScalar(1);
    }
    const P = g.player; for (const [i, w] of this.who) { w.look = hypot(P.x - w.x, P.z - w.z) < 40 ? { x: P.x, y: P.y + 1.4, z: P.z } : null; w.mode = this.lit[i] ? 'stand' : 'wave'; }
    this.people.update(cam);
  }
  /** Gone with everything on it. */
  dispose() {
    this.g.world.halos.remove(-606); this.root.removeFromParent(); this.people.dispose(); this.people.root.removeFromParent();
    this.root.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); if (o instanceof THREE.Mesh) { o.geometry.dispose(); const m = o.material as THREE.Material & { map?: THREE.Texture | null }; if (m.userData?.own) { m.map?.dispose(); m.dispose(); } } });
  }
}
