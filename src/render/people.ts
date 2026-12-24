import * as THREE from 'three';
import type { Motion } from '../anim/clips';
import { CODE, closeUp, distant } from '../anim/folk';
import { amble, DOING, Sketch } from '../anim/modes';
import { B, Body } from '../anim/rig';
import { Bend, bends, bent, PLAIN, SKIN } from '../anim/skin';
import { between, cloth, fingers, head, pose, type Pose } from '../anim/solve';
import { bentDepth, lambert, U, type Bending } from './materials';

/** What a person is doing. The poses are in anim/modes.ts. */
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
  /** Metres per second, for the walking animation. Moving is up to the caller. For `pitch`, `bat` and `toss` it is the progress from 0 to 1. */
  speed: number;
  /** 1 is an adult of average height. */
  scale: number;
  folk: Folk;
  /** Keeps people out of step with each other, and gives each a way of their own to stand and sit. */
  phase: number;
  /** Steps taken so far, as a part of a full stride. People counts it while they walk. */
  stride: number;
  hidden?: boolean;
  /** Height of the seat above y, for `sit`. */
  seat?: number;
  /** A pose of their own in place of what the mode does: one that stays, or one for the time in seconds. In their own frame, as if they were of average height. */
  pose?: Pose | ((t: number) => Pose) | null;
  /** Or a recorded or keyed movement and the time in it, which is up to the caller. It comes before pose and mode. */
  move?: { motion: Motion; t: number } | null;
  /** A point in the world they look at, as far as a neck turns. */
  look?: { x: number; y: number; z: number } | null;
  /** Moves the body itself, every frame and as far as people are drawn, in place of mode and pose: for sports. The body is in the frame of the person, as if they were of
   *  average height, and has to be solved. Gives how far the right and the left hand are closed. */
  drive?: ((b: Body, dt: number) => readonly [number, number]) | null;
  /** Something in the right and the left hand. It gets the frame of the hand, which hangs along -y with the thumb toward +x, and is only seen close up. */
  holds?: [THREE.Object3D | null, THREE.Object3D | null];
}

// ------------------------------------------------------------------- bends --
/** All bends of all people are in one texture, WIDE of them side by side. At its beginning are reels: loops of a mode, worked out once, for everybody who is
 *  too far away for a pose of their own. After them comes room for those who are near. */
const WIDE = 17, REELS = WIDE * 26, OWN = WIDE * 20, SIZE = PLAIN * 8;
const POOL = {
  tex: bends(REELS + OWN, PLAIN, WIDE), next: 0, free: Array.from({ length: OWN }, (_, i) => REELS + OWN - 1 - i), dirty: new Set<number>(),
  /** This one has changed and has to go to the graphics card. */
  touch(slot: number) { this.dirty.add(Math.floor(slot / WIDE)); },
  /** Only rows with something new are sent. */
  send() {
    if (!this.dirty.size) return;
    const t = this.tex, w = SIZE * WIDE;
    t.clearUpdateRanges();
    for (const r of this.dirty) t.addUpdateRange(r * w, w);
    t.needsUpdate = true;
  },
};
POOL.tex.onUpdate = () => POOL.dirty.clear();
const DATA = POOL.tex.image.data as unknown as Float32Array;

interface Reel { base: number; n: number; seconds: number }
const reels = new Map<string, Reel>(), S = new Sketch(), W1 = new Body(), W2 = new Body(), SOFT = new Float32Array(6);
/** How many pictures a reel has, how long it runs, and in how many ways different people do it. */
const FILM: Record<string, [n: number, seconds: number, ways: number]> = { stand: [6, 21, 4], sit: [4, 26, 5], cheer: [14, 2.2, 3], wave: [10, 0.827, 1], clap: [8, 0.72, 2], point: [2, 9, 1], shout: [6, 2.1, 1], work: [14, 2.73, 1], carry: [2, 15, 1], phone: [4, 24, 2], pitch: [20, 1, 1], bat: [10, 1, 1], lean: [2, 17, 1], dance: [14, 2.33, 2], crouch: [2, 9, 1], toss: [12, 1, 1], slow: [18, 1, 1], walk: [18, 1, 1], jog: [18, 1, 1], run: [18, 1, 1] };
const ONCE = new Set(['pitch', 'bat', 'toss']), PACE: Record<string, number> = { slow: 0.85, walk: 1.35, jog: 2.9, run: 5 };
const seatOf = (h = 0.355) => h + 0.095;

/** Fill the sketch: what somebody in this mode looks like at a moment. */
function sketch(mode: string, t: number, ph: number, v: number, seat?: number) {
  S.rest();
  if (PACE[mode]) amble(S, t, PACE[mode]); else DOING[mode](S, t, ph, v);
  if (mode === 'sit' && seat !== undefined) { const d = seatOf(seat) - S.p.hip[1]; S.p.hip[1] += d; S.p.hands[0][1] += d; S.p.hands[1][1] += d; }
}
function reel(mode: string, way: number): Reel {
  const [n, seconds, ways] = FILM[mode], k = `${mode}${way % ways}`;
  let r = reels.get(k);
  if (r) return r;
  if (POOL.next + n > REELS) return reels.values().next().value!; // never happens, but nobody should vanish for it
  r = { base: POOL.next, n, seconds }; POOL.next += n; reels.set(k, r);
  const ph = 0.021 + (way % ways) * 0.1371, b = new Bend(PLAIN, DATA), once = ONCE.has(mode), walks = !!PACE[mode];
  const shot = (o: Body, t: number) => { if (once) sketch(mode, 0, ph, t); else sketch(mode, walks ? t : t * seconds, ph, 0); pose(o, S.p); };
  for (let i = 0; i < n; i++) {
    const t = once ? i / (n - 1) : i / n;
    shot(W1, t);
    if (!once && !walks && t > 0.7) { shot(W2, t - 1); between(W1, W2, W1, (t - 0.7) / 0.3); } // the end runs into the beginning
    for (const s of [0, 1] as const) fingers(b, s, S.p.grip[s], S.p.point[s]);
    cloth(b, W1, SOFT, 0);
    b.at((r.base + i) * SIZE).set(W1);
    POOL.touch(r.base + i);
  }
  return r;
}

// ------------------------------------------------------------------ actors --
/** Somebody near enough for a pose of their own. */
class Actor {
  readonly body = new Body();
  slot = -1; who: Person | null = null;
  private was = new Body(); private fade = 1; private over = 0.3;
  private bend = new Bend(PLAIN, DATA);
  private flaps = new Float32Array(6); private grips = new Float32Array(2);
  private mode = ''; private own: unknown = null;
  private x = 0; private y = 0; private z = 0;
  private left = 0; private down = 0;
  /** Seconds since the last picture. */
  wait = 0;

  /** Begin with somebody else. */
  take(p: Person, slot: number) { this.who = p; this.slot = slot; this.fade = 1; this.mode = ''; this.own = null; this.left = this.down = 0; this.wait = 0; this.x = p.x; this.y = p.y; this.z = p.z; this.grips.fill(0.27); }

  update(p: Person, dt: number, t: number) {
    const own = p.drive ? 2 : p.move?.motion ?? (p.pose ? 1 : 0), dx = p.x - this.x, dz = p.z - this.z, moved = Math.hypot(dx, p.y - this.y, dz), first = this.mode === '';
    if (moved > 1.3 && !first) { this.take(p, this.slot); this.update(p, dt, t); return; } // put somewhere else
    if (!first && (p.mode !== this.mode || own !== this.own)) {
      this.was.copy(this.body); this.fade = 0; this.over = p.mode === 'sit' || this.mode === 'sit' ? 0.55 : 0.32;
      if (this.mode === 'pitch') { const a = p.yaw + Math.PI / 2, c = Math.cos(a), s = Math.sin(a); this.was.hips[0] -= (dx * c - dz * s) / p.scale; this.was.hips[2] -= (dx * s + dz * c) / p.scale; this.was.solve(); } // the last step is kept
    }
    this.mode = p.mode; this.own = own; this.x = p.x; this.y = p.y; this.z = p.z;
    const b = this.body;
    if (p.drive) { const g = p.drive(b, dt), k = 1 - Math.exp(-14 * dt); for (const i of [0, 1] as const) { this.grips[i] += (g[i] - this.grips[i]) * k; fingers(this.bend, i, this.grips[i], 0); } } else if (p.move) { const m = p.move.motion; m.sample(p.move.t, b); b.solve(); HOLD.grip = m.grips as [number, number] | undefined; this.close(HOLD, dt); } else if (p.pose) { const q = typeof p.pose === 'function' ? p.pose(t) : p.pose; pose(b, q); this.close(q, dt); } else {
      if (p.mode === 'walk') { S.rest(); amble(S, p.phase + p.stride, p.speed); } else sketch(p.mode, t + p.phase * 60, p.phase, p.speed, p.seat);
      pose(b, S.p); this.close(S.p, dt);
    }
    if (p.look || Math.abs(this.left) + Math.abs(this.down) > 0.01) this.watch(p, dt);
    if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / this.over); const k = this.fade * this.fade * (3 - 2 * this.fade); if (k < 1) between(this.was, b, b, k); }
    cloth(this.bend, b, this.flaps, first ? 0 : dt);
    this.bend.at(this.slot * SIZE).set(b);
    POOL.touch(this.slot);
  }
  private close(q: Pick<Pose, 'grip' | 'bar' | 'palm' | 'point'>, dt: number) { const k = 1 - Math.exp(-14 * dt); for (const i of [0, 1] as const) { const g = q.grip?.[i] ?? (q.bar?.[i] ? 0.92 : q.palm?.[i] ? 0.1 : 0.27); this.grips[i] += (g - this.grips[i]) * k; fingers(this.bend, i, this.grips[i], q.point?.[i] ?? 0); } }

  /** Turn head and shoulders toward what they look at, and back. */
  private watch(p: Person, dt: number) {
    const b = this.body, h = B.head * 3, k = 1 - Math.exp(-7 * dt);
    let left = 0, down = 0;
    if (p.look) {
      const dx = p.look.x - p.x, dz = p.look.z - p.z, a = Math.atan2(-dx, -dz) - p.yaw, d = Math.hypot(dx, dz);
      left = Math.atan2(Math.sin(a), Math.cos(a)); down = Math.atan2(p.y + (b.p[h + 1] + 0.1) * p.scale - p.look.y, Math.max(0.3, d));
      if (Math.abs(left) > 1.9) left = down = 0; // behind them: not worth it
      left = Math.max(-1.15, Math.min(1.15, left)); down = Math.max(-0.7, Math.min(0.8, down));
    }
    this.left += (left - this.left) * k; this.down += (down - this.down) * k;
    if (Math.abs(this.left) + Math.abs(this.down) < 0.01) return;
    // The head as it would be, and most of the way to where it should be.
    const w = b.w, o = B.head * 4, fx = 1 - 2 * (w[o + 1] ** 2 + w[o + 2] ** 2), fz = 2 * (w[o] * w[o + 2] - w[o + 1] * w[o + 3]), face = Math.atan2(-fz, fx), on = p.look ? 1 : Math.min(1, Math.abs(this.left) * 3);
    head(b, face * (1 - on) + this.left, this.down + 0.05, 0);
  }

  /** Put things into the hands: a matrix in the frame of the group. */
  hold(p: Person, i: 0 | 1, o: THREE.Object3D) {
    const j = i ? B.handL : B.handR, b = this.body;
    M.compose(V.set(p.x, p.y, p.z), Q.setFromAxisAngle(UP, p.yaw + Math.PI / 2), V2.setScalar(p.scale));
    o.position.fromArray(b.p, j * 3).applyMatrix4(M); o.quaternion.copy(Q.multiply(Q2.fromArray(b.w, j * 4))); o.scale.setScalar(p.scale);
  }
}
const HOLD: Pick<Pose, 'grip'> = {}, M = new THREE.Matrix4(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

// ----------------------------------------------------------------- drawing --
const HEAD = /* glsl */ `${SKIN}
attribute vec4 at;    // x, y, z, yaw
attribute vec4 doing; // place of the bend, scale, what they wear
attribute vec3 cSkin, cTop, cLow, cHair, cAcc;
void person() {
  int s = int(doing.x + 0.5), o = int(rig.w + 0.5);
  skin(ivec2((s % ${WIDE}) * ${PLAIN * 2}, s / ${WIDE}));
  if (o != 0 && ((int(doing.z + 0.5) >> (o - 1)) & 1) == 0) pv = vec3(0.0);
  float yw = at.w + 1.5707963, c = cos(yw), n = sin(yw);
  pv *= doing.y;
  pv = vec3(pv.x * c + pv.z * n, pv.y, -pv.x * n + pv.z * c) + at.xyz; nv = vec3(nv.x * c + nv.z * n, nv.y, -nv.x * n + nv.z * c);
}
`;
let shared: { near: THREE.BufferGeometry; far: THREE.BufferGeometry; mat: THREE.Material; depth: THREE.Material } | null = null;
function parts() {
  if (shared) return shared;
  const b: Bending = { name: 'people', head: HEAD, call: 'person();', uniforms: { uBend: { value: POOL.tex } } };
  const mat = lambert({
    name: 'people', uniforms: b.uniforms,
    vHead: `attribute vec4 pcol;\nvarying vec3 vCol;\n${HEAD}`,
    vNormal: 'person();\nvec3 objectNormal = nv;',
    vBegin: `transformed = pv;
      int k = int(pcol.a * 255.0 + 0.5), on = int(doing.z + 0.5);
      vCol = k == ${CODE.SKIN} ? cSkin : k == ${CODE.TOP} ? cTop : k == ${CODE.LOW} ? cLow : k == ${CODE.HAIR} ? cHair : k == ${CODE.ACC} ? cAcc : k == ${CODE.FORE} ? ((on & ${WEAR.coat}) != 0 ? cTop : cSkin) : k == ${CODE.SHIN} ? ((on & ${WEAR.skirt}) != 0 ? cSkin : cLow) : pow(pcol.rgb, vec3(2.2));`,
    fHead: 'varying vec3 vCol;',
    color: 'diffuseColor.rgb = weathered(vCol, n, w, 0.25);',
  });
  return (shared = { near: closeUp(), far: distant(), mat, depth: bentDepth(b) });
}

const FIELDS: [string, number][] = [['at', 4], ['doing', 4], ['cSkin', 3], ['cTop', 3], ['cLow', 3], ['cHair', 3], ['cAcc', 3]];
class Batch {
  readonly mesh: THREE.Mesh;
  private a: Record<string, THREE.InstancedBufferAttribute> = {};
  n = 0;
  constructor(max: number, src: THREE.BufferGeometry, mat: THREE.Material, depth: THREE.Material, shadow: boolean) {
    const g = new THREE.InstancedBufferGeometry();
    for (const k of ['position', 'normal', 'pcol', 'rig']) g.setAttribute(k, src.getAttribute(k));
    g.setIndex(src.getIndex());
    for (const [k, s] of FIELDS) { const b = (this.a[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s)); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.customDepthMaterial = depth;
    this.mesh.castShadow = shadow; this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    g.instanceCount = 0; this.mesh.visible = false; // until the first update, or it would count as infinitely many
    /** One of them as the shader draws them, for pictures without a browser. */
    this.mesh.userData.instance = (i: number) => bent(src, DATA, Math.round(this.a.doing.getX(i)) * SIZE);
  }
  put(p: Person, slot: number) {
    const i = this.n++, f = p.folk, A = this.a;
    A.at.setXYZW(i, p.x, p.y, p.z, p.yaw); A.doing.setXYZW(i, slot, p.scale, f.wear, 0);
    for (const [k, h] of [['cSkin', f.skin], ['cTop', f.top], ['cLow', f.low], ['cHair', f.hair], ['cAcc', f.accent]] as const) { tint.setHex(h, THREE.SRGBColorSpace); A[k].setXYZ(i, tint.r, tint.g, tint.b); }
  }
  end() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n) for (const [k, s] of FIELDS) { const b = this.a[k]; b.clearUpdateRanges(); b.addUpdateRange(0, this.n * s); b.needsUpdate = true; }
  }
}
const tint = new THREE.Color();

/** Closer than this somebody gets a pose of their own; farther away than the second they go back to a reel. */
const IN = 15, OUT = 18;

/** A group of simple people drawn together. Detailed ones near the camera, plain ones farther out, none beyond `far`. */
export class People {
  readonly root = new THREE.Group();
  readonly all: Person[] = [];
  private near: Batch; private plain: Batch;
  private then = 0; private frame = 0;
  private acts = new Map<Person, Actor>(); private idle: Actor[] = [];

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
  remove(p: Person) { const i = this.all.indexOf(p); if (i >= 0) this.all.splice(i, 1); this.leave(p); }

  private leave(p: Person) {
    const a = this.acts.get(p);
    if (!a) return;
    this.acts.delete(p); a.who = null; POOL.free.push(a.slot); this.idle.push(a);
    for (const o of p.holds ?? []) if (o) o.visible = false;
  }
  /** Someone far away: a picture out of a reel. */
  private seen(p: Person) {
    const walks = p.mode === 'walk', m = walks ? (p.speed < 1.05 ? 'slow' : p.speed < 2.2 ? 'walk' : p.speed < 3.9 ? 'jog' : 'run') : p.mode, r = reel(m, Math.floor(p.phase * 97)), t = walks ? p.phase + p.stride : ONCE.has(m) ? Math.min(0.999, p.speed) : U.uTime.value / r.seconds + p.phase * 7;
    return r.base + Math.floor((((t % 1) + 1) % 1) * r.n);
  }

  /** Send everyone to the graphics card. Call once per frame with the camera position. */
  update(cam: { x: number; y: number; z: number }) {
    const { near, plain, all, acts } = this, T = U.uTime.value, dt = Math.min(0.2, Math.max(0, T - this.then));
    this.then = T; this.frame++;
    near.n = plain.n = 0;
    for (let k = 0; k < all.length; k++) {
      const p = all[k];
      if (p.mode === 'walk') p.stride = (p.stride + (dt * p.speed) / (2 * (0.62 + p.speed * 0.19))) % 1;
      const d = (p.x - cam.x) ** 2 + (p.y - cam.y) ** 2 + (p.z - cam.z) ** 2;
      if (p.hidden || d > this.far * this.far) { this.leave(p); continue; }
      let a = acts.get(p), close = d < (a ? OUT * OUT : IN * IN) || ((!!p.pose || !!p.move || !!p.holds) && d < this.split * this.split) || !!p.drive;
      if (close && !a && POOL.free.length) { a = this.idle.pop() ?? new Actor(); a.take(p, POOL.free.pop()!); acts.set(p, a); a.wait = 1; }
      if (!close && a) { this.leave(p); a = undefined; }
      close = !!a;
      if (a) {
        // Twenty steps away nobody can tell whether a figure moves sixty times a second or twenty.
        const every = p.drive || d < 64 ? 1 : d < 169 ? 2 : 3;
        a.wait += dt;
        if (every === 1 || (this.frame + k) % every === 0 || a.wait >= 1) { a.update(p, Math.min(a.wait, 0.2), T); a.wait = 0; }
        if (p.holds) for (const i of [0, 1] as const) { const o = p.holds[i]; if (!o) continue; if (o.parent !== this.root) this.root.add(o); o.visible = true; a.hold(p, i, o); }
      }
      const slot = a ? a.slot : this.seen(p);
      if (d < (p.drive ? 4 : 1) * this.split * this.split && near.n < 60 && near.n < this.max) near.put(p, slot); else if (plain.n < this.max) plain.put(p, slot);
    }
    near.end(); plain.end();
    POOL.send();
  }

  /** Where somebody's palm is, in the world. */
  hand(p: Person, i: 0 | 1, out = new THREE.Vector3()) {
    const a = this.acts.get(p);
    if (a) { const b = a.body, j = i ? B.handL : B.handR; out.set(0, -0.064, i ? 0.017 : -0.017).applyQuaternion(Q.fromArray(b.w, j * 4)).add(V.fromArray(b.p, j * 3)); } else out.set(0.05, 0.8, i ? -0.26 : 0.26);
    return out.multiplyScalar(p.scale).applyAxisAngle(UP, p.yaw + Math.PI / 2).add(V.set(p.x, p.y, p.z));
  }

  dispose() { for (const p of [...this.acts.keys()]) this.leave(p); for (const b of [this.near, this.plain]) b.mesh.geometry.dispose(); }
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
