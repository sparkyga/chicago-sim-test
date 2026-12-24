import * as THREE from 'three';
import { U } from '../../render/materials';
import { Avatar } from '../avatar';
import type { Look } from '../../core/save';
import { MID } from '../flight';
import { RIDERS } from '../riders';
import { byId, type Vehicle } from '../vehicles';

/** Where a racer is, and how it is turned. */
export interface Spot { x: number; y: number; z: number; yaw: number; pitch: number; roll: number }
export const spot = (): Spot => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 });

/** A finished run, small enough to keep: about 3 KB a minute. */
export interface Run {
  /** Seconds in all, and at every gate, penalties included. */
  t: number; s: number[];
  /** The vehicle, how many times a second it was written down, and the track itself. */
  ride: string; hz: number; d: string;
  /** When it was driven, to know which ones are old. */
  at?: number;
}

const HZ = 8, HEAD = 12, TURN = Math.PI * 2;
/** Steps the numbers are rounded to: 10 cm, 5 cm, 0.01 rad, 1/40 rad. */
const Q = { x: 10, y: 20, yaw: 100, tilt: 40 };
const near = (a: number, b: number) => { const d = (b - a) % TURN; return d > Math.PI ? d - TURN : d < -Math.PI ? d + TURN : d; };

/** Writes a run down while it happens. The time is the one that counts, so a penalty is a stretch in which the ghost hardly moves. */
export class Tape {
  private n = 0;
  private was = spot(); private last = -1; private yaw = 0;
  private q: number[] = [];

  /** Once a frame. Between two frames the way is a straight line. */
  add(t: number, p: Spot) {
    const w = this.was;
    if (this.last < 0) { this.yaw = p.yaw; this.put(p, p, 0); this.n = 1; } else {
      const dt = t - this.last;
      for (; this.n / HZ <= t; this.n++) this.put(w, p, dt > 0 ? (this.n / HZ - this.last) / dt : 1);
    }
    this.last = t;
    w.x = p.x; w.y = p.y; w.z = p.z; w.yaw = p.yaw; w.pitch = p.pitch; w.roll = p.roll;
  }
  private put(a: Spot, b: Spot, k: number) {
    const m = (u: number, v: number) => u + (v - u) * k, yaw = a.yaw + near(a.yaw, b.yaw) * k;
    this.yaw += near(this.yaw, yaw); // goes on past half a turn, so that two samples are never a whole turn apart
    this.q.push(Math.round(m(a.x, b.x) * Q.x), Math.round(m(a.z, b.z) * Q.x), Math.round(m(a.y, b.y) * Q.y), Math.round(this.yaw * Q.yaw), tilt(m(a.pitch, b.pitch)), tilt(m(a.roll, b.roll)));
  }

  /** Everything so far as text. Long runs are written down half as often. */
  pack(): { hz: number; d: string } {
    const step = this.n > HZ * 240 ? 2 : 1, q = this.q, n = Math.ceil(this.n / step), b = new Uint8Array(HEAD + n * 6), v = new DataView(b.buffer), at = [q[0], q[1], q[2], q[3]];
    v.setInt32(0, at[0], true); v.setInt32(4, at[1], true); v.setInt16(8, at[2], true); v.setInt16(10, at[3], true);
    for (let i = 0; i < n; i++) {
      const o = i * step * 6, p = HEAD + i * 6;
      for (let k = 0; k < 4; k++) { const d = Math.max(-127, Math.min(127, q[o + k] - at[k])); at[k] += d; v.setInt8(p + k, d); }
      v.setInt8(p + 4, q[o + 4]); v.setInt8(p + 5, q[o + 5]);
    }
    let s = '';
    for (const c of b) s += String.fromCharCode(c);
    return { hz: HZ / step, d: btoa(s) };
  }
}
const tilt = (a: number) => Math.max(-127, Math.min(127, Math.round(near(0, a) * Q.tilt)));

/** Plays a run back. With `to` it is stretched to end after so many seconds. */
export class Replay {
  private a: Float32Array;
  private n: number;
  private p = spot();
  readonly k: number;
  constructor(readonly run: Run, readonly to = run.t) {
    const s = atob(run.d), b = Uint8Array.from(s, (c) => c.charCodeAt(0)), v = new DataView(b.buffer), n = (this.n = Math.floor((b.length - HEAD) / 6)), a = (this.a = new Float32Array(n * 6)), at = [v.getInt32(0, true), v.getInt32(4, true), v.getInt16(8, true), v.getInt16(10, true)];
    for (let i = 0; i < n; i++) {
      const o = i * 6;
      for (let k = 0; k < 4; k++) at[k] += v.getInt8(HEAD + o + k);
      a[o] = at[0] / Q.x; a[o + 1] = at[1] / Q.x; a[o + 2] = at[2] / Q.y; a[o + 3] = at[3] / Q.yaw; a[o + 4] = v.getInt8(HEAD + o + 4) / Q.tilt; a[o + 5] = v.getInt8(HEAD + o + 5) / Q.tilt;
    }
    this.k = run.t / to;
  }

  /** Where it was after `t` seconds. The same object every time. */
  at(t: number): Spot {
    const { a, n, p } = this, f = Math.max(0, Math.min(n - 1.001, t * this.k * this.run.hz)), i = Math.floor(f), u = f - i, o = i * 6, e = Math.min(n - 1, i + 1) * 6, b = Math.max(0, i - 1) * 6, c = Math.min(n - 1, i + 2) * 6;
    // A curve through four samples, or eight corners a second would show.
    const curve = (j: number) => { const A = a[b + j], B = a[o + j], C = a[e + j], D = a[c + j]; return B + 0.5 * u * (C - A + u * (2 * A - 5 * B + 4 * C - D + u * (3 * (B - C) + D - A))); }, line = (j: number) => a[o + j] + (a[e + j] - a[o + j]) * u;
    p.x = curve(0); p.z = curve(1); p.y = line(2); p.yaw = curve(3); p.pitch = line(4); p.roll = line(5);
    return p;
  }
  /** Seconds at a gate, stretched like the rest. */
  split(i: number): number | undefined { const s = this.run.s[i]; return s === undefined ? undefined : s / this.k; }
}

const KEY = 'chicago-sim.ghosts', MOST = 600_000;
/** The best run of every course, in a place of its own: it is large, and the save has to stay small. */
export class Shelf {
  private all: Record<string, Run> = {};
  constructor() {
    try {
      const q = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, Run>;
      for (const [k, r] of Object.entries(q)) if (r && typeof r.d === 'string' && typeof r.ride === 'string' && Number.isFinite(r.t) && r.t > 0 && Number.isFinite(r.hz) && r.hz > 0 && Array.isArray(r.s) && r.s.every(Number.isFinite)) this.all[k] = r;
    } catch { /* none, then */ }
  }
  get(id: string): Run | null { return this.all[id] ?? null; }
  /** Keep a run. When there is no more room the oldest ones go. */
  set(id: string, r: Run) {
    this.all[id] = { ...r, at: Date.now() };
    for (;;) {
      const t = JSON.stringify(this.all), old = Object.entries(this.all).filter(([k]) => k !== id).sort((a, b) => (a[1].at ?? 0) - (b[1].at ?? 0))[0];
      if (t.length <= MOST) try { localStorage.setItem(KEY, t); return; } catch { /* full: make room */ }
      if (!old) return;
      delete this.all[old[0]];
    }
  }
  forget(id: string) { if (!this.all[id]) return; delete this.all[id]; try { localStorage.setItem(KEY, JSON.stringify(this.all)); } catch { /* private mode */ } }
}

/** One mesh from everything under `root`, in its frame. Figures are bent by the graphics card; they can say where their skin is now. */
function bake(root: THREE.Object3D, into: { p: number[]; i: number[] }) {
  root.updateMatrixWorld(true);
  const home = root.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.geometry?.attributes.position) return;
    for (let q: THREE.Object3D | null = o; q && q !== root; q = q.parent) if (!q.visible) return;
    const n = o.geometry.attributes.position.count, I = o.geometry.index, base = into.p.length / 3, skin = (o.userData.bent as (() => { P: Float32Array }) | undefined)?.().P, gone = (i: number) => !!skin && !(skin[i * 3] === skin[i * 3]); // parts that are hidden have no place
    m.multiplyMatrices(home, o.matrixWorld);
    for (let i = 0; i < n; i++) { if (gone(i)) { into.p.push(0, 0, 0); continue; } (skin ? v.fromArray(skin, i * 3) : o.getVertexPosition(i, v)).applyMatrix4(m); into.p.push(v.x, v.y, v.z); }
    for (let k = 0, at = (j: number) => (I ? I.getX(j) : j), N = I ? I.count : n; k + 2 < N; k += 3) if (!gone(at(k)) && !gone(at(k + 1)) && !gone(at(k + 2))) into.i.push(base + at(k), base + at(k + 1), base + at(k + 2));
  });
}

/** What a ghost is drawn in: one's own best run, and the pace of the next medal. Neither is a colour that water, buoys or gates have. */
export const TINT = { best: 0x8a3ffc, gold: 0xff8a00 } as const;
/** See-through, brighter toward its edges. Drawn twice: first only its depth, so that nothing shows through from the inside. */
export class Shade {
  readonly root = new THREE.Group();
  private mat: THREE.ShaderMaterial;
  private geo: THREE.BufferGeometry;
  /** Height of the middle it rolls about. */
  private mid = 0;

  constructor(ride: string | null, look: Look, color: number) {
    const all = { p: [] as number[], i: [] as number[] };
    if (ride) {
      const d = byId(ride), m = d.make();
      bake(m.root, all);
      m.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      if (d.seat || d.kind === 'pack') this.rider(look, d.seat && (RIDERS[ride]?.({ steer: 0, speed: d.top, roll: 0, pitch: 0, grounded: true, vy: 0, throttle: 0.7, crank: 0, legs: 0, t: 0 }) ?? d.seat), all);
    } else this.rider(look, null, all);
    const g = (this.geo = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(all.p, 3)); g.setIndex(all.i); g.computeVertexNormals();
    if (ride && byId(ride).kind === 'plane') g.translate(0, -(this.mid = MID), 0);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uCol: { value: new THREE.Color(color) }, uA: { value: 0 }, uNight: U.uNight },
      vertexShader: 'varying vec3 n, v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }',
      // By day a dark body with a bright rim, by night a bright one: water can be anything from white to black.
      fragmentShader: `uniform vec3 uCol; uniform float uA, uNight; varying vec3 n, v; void main() { float f = pow(1.0 - abs(dot(normalize(n), normalize(v))), 1.8); gl_FragColor = vec4(mix(uCol * mix(0.82, 1.25, uNight), mix(uCol, vec3(1.0), 0.72), f), uA * mix(0.55 + 0.45 * f, 1.0, smoothstep(14.0, 34.0, length(v)))); // from afar there is not enough of it to look through
        #include <colorspace_fragment>
      }`,
    });
    const deep = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true /* or it would be drawn before the wake and punch holes in it */ })), skin = new THREE.Mesh(g, this.mat);
    deep.renderOrder = 8; skin.renderOrder = 9;
    this.root.add(deep, skin);
    this.root.rotation.order = 'YZX';
    this.root.visible = false;
  }
  private rider(look: Look, seat: Parameters<Avatar['snap']>[0] | null, all: { p: number[]; i: number[] }) {
    const a = new Avatar(look);
    if (seat) a.snap(seat);
    bake(a.root, all);
    a.figure.dispose();
  }

  /** `away` is how far it is from the camera: right beside it there would be nothing else to see. */
  show(p: Spot, away: number, alpha = 0.95) {
    const a = alpha * Math.max(0, Math.min(1, (away - 5) / 9)), R = this.root;
    R.visible = a > 0.01;
    this.mat.uniforms.uA.value = a;
    R.position.set(p.x, p.y + this.mid, p.z);
    R.rotation.set(p.roll, p.yaw + Math.PI / 2, p.pitch);
  }
  dispose() { this.root.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}

/** Where a vehicle is, for the tape. */
export function read(v: Vehicle, p: Spot) { p.x = v.x; p.y = v.y; p.z = v.z; p.yaw = v.yaw; p.pitch = v.pitch; p.roll = v.roll; return p; }
