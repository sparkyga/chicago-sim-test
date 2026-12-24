import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { pick, TOPS } from '../../game/looks';
import { U } from '../../render/materials';
import { ease } from '../shows/kit';
import type { Lantern } from '../table';
import { blend, Hand, handmade, LET, PINCH, REACH, TIP, type Held } from './hand';
import { L } from './light';
import { AXIS, BX, BZ, FLOOR, inCity, INNER, onTable, SCALE, TABLE, TALL, TURN } from './plan';
import { thing, type Id } from './things';

const { min, max, hypot, sin, PI } = Math;
/** Where in the frame of the hand it holds something, and what it points with when it holds nothing. */
const GRIP = new THREE.Vector3(0.106, -0.068, -0.030), POINT = new THREE.Vector3(0.150, -0.040, -0.014);
/** Metres a second over the table, and seconds the big one comes behind. */
const SPEED = 0.35, BEHIND = 0.3;

/** Where a hand is and how it is held: once for the table, once for the city. */
interface Pose { x: number; z: number; /** Of the point it holds with, over the board. */ y: number; turn: number; pitch: number; pinch: number; let: number; tip: number }
const X = new THREE.Vector3(), E = new THREE.Vector3(), Q = new THREE.Quaternion(), BACK = new THREE.Vector3(-1, 0, 0), EU = new THREE.Euler(0, 0, 0, 'YZX');

/** Puts a hand in its place. `k` is its scale, `rise` the least slope of the arm. */
export function set(h: Hand, big: boolean, p: Pose, at: THREE.Vector3, k: number, elbow: THREE.Vector3, rise: number) {
  const m = big ? h.big : h.small; EU.set(0, p.turn, -p.pitch); m.quaternion.setFromEuler(EU); m.scale.setScalar(k);
  X.lerpVectors(POINT, GRIP, p.pinch).multiplyScalar(k).applyQuaternion(m.quaternion); m.position.copy(at).sub(X);
  // The arm goes from the wrist to where the elbow is.
  E.copy(elbow).sub(m.position); const flat = hypot(E.x, E.z); E.y = max(E.y, flat * rise); E.normalize().applyQuaternion(Q.copy(m.quaternion).invert());
  const held: Held = blend(blend(blend(REACH, PINCH, p.pinch), LET, p.let), TIP, p.tip); h.bend(held, new THREE.Matrix4().makeRotationFromQuaternion(Q.setFromUnitVectors(BACK, E)), big ? 2 : 1);
}

/** Somebody stands at the table and reaches over it. */
export class Reach {
  hand: Hand | null = null; private wear = '';
  on = false; /** Looking out of the window. */ window = false;
  /** The point under the hand, on the table. */
  x = 0; z = 0; private vx = 0; private vz = 0; private n: [number, number] = [0, 0]; private lat = 0; private t = 0; private low = 0; private busy = 0; private act: 'put' | 'take' | null = null; private done = false; private lift = 0; private held = 0; private open = 0; private roof = 0; private looked = 0; private auto = 0;
  private a: Pose = { x: 0, z: 0, y: 0.2, turn: 0, pitch: 0.3, pinch: 0, let: 0, tip: 0 }; private b: Pose = { ...this.a };
  private eye = new THREE.Vector3(); private aim = new THREE.Vector3(); private win = new THREE.Vector3(); private winAim = new THREE.Vector3(); private fov = 50; private fresh = true;
  /** The arm of the big hand while nobody sees it: it comes down out of the haze and goes back into it. */
  private far = 1;
  constructor(readonly T: Lantern) {}

  /** The hand in the clothes one wears. */
  private dress() {
    const l = this.T.g.store.data.look, w = `${l.skin}|${l.top}`; if (this.hand && this.wear === w) return this.hand;
    if (this.hand) { this.T.room.remove(this.hand.small); this.T.sky.remove(this.hand.big); this.hand.dispose(); }
    const it = handmade(pick(TOPS, l.top).sleeves === 'long'); let r = it.next(); while (!r.done) r = it.next();
    this.hand = new Hand(r.value, l); this.wear = w; this.T.room.add(this.hand.small); this.T.sky.add(this.hand.big); this.hand.big.visible = false; return this.hand;
  }
  /** The hand lies at rest or is on its way; the big one is seen only while somebody reaches. */
  get bigger() { return this.hand && this.on ? this.hand.big : null; }

  start() {
    const T = this.T, g = T.g, P = g.player, u = P.x - AXIS[0], v = P.z - AXIS[1]; this.dress();
    // The side one stands on. The arm comes from there.
    this.n = Math.abs(u) / BX > Math.abs(v) / BZ ? [u > 0 ? -1 : 1, 0] : [0, v > 0 ? -1 : 1]; this.lat = this.n[0] ? max(-0.9, min(0.9, v)) : max(-0.9, min(0.9, u));
    this.x = this.n[0] ? -this.n[0] * (BX - 0.42) : this.lat; this.z = this.n[1] ? -this.n[1] * (BZ - 0.42) : this.lat; this.vx = this.vz = this.t = this.low = this.busy = 0; this.act = null; this.lift = 1; this.held = T.carry ? 1 : 0; this.open = 0; this.window = false; this.shown = 0; this.auto = 0; this.fresh = true; this.far = 1; this.on = true;
    P.vx = P.vz = 0; audio.play('step-wood', 0.4); this.place(0, true);
    const end = () => { if (!this.on) return; this.on = false; if (this.hand) { this.hand.small.visible = this.hand.big.visible = false; } U.uOver.value.w = 0; L.uHand.value.w = 0; g.closer.k = 0; T.want = 0.55; T.dark = T.tipped = 0; T.arm(null); T.home(); T.things.glass.visible = true; };
    g.act = {
      title: 'The whole city', note: '', music: 'none', arms: true, keys: this.keys(),
      update: (dt) => { if (g.input.hit('KeyE') && !this.busy) { g.input.eat('KeyE'); g.act = null; end(); g.rig.cut(); return; } this.step(dt); if (g.act) { g.act.note = this.under(); g.act.keys = this.keys(); } },
      pose: (dt) => { g.avatar.root.position.set(P.x, P.y, P.z); g.avatar.update(dt, 'stand', 0); }, view: (dt, cam) => this.view(dt, cam), cancel: end,
    };
  }
  private keys() {
    const T = this.T, k = [...(T.carry ? [key('Space', 'Space', 'Put down')] : this.over() ? [key('Space', 'Space', 'Take')] : []), key('KeyV', 'V', this.window ? 'Table' : 'Window'), key('KeyE', 'E', 'Step back')];
    return T.g.hud.touch ? k : [key('KeyW', 'WASD', 'Move'), ...k];
  }
  /** Something small that stands under the hand. */
  private over(): Id | null { let best: Id | null = null, d = 75; const [x, z] = inCity(this.x, this.z); for (const p of this.T.out.list) { const e = hypot(p.x - x, p.z - z); if (e < d) { d = e; best = p.id; } } return best; }
  private said = ''; private saidT = 0;
  /** What is under it, as people here say it: the nearest corner. */
  private under() {
    if (this.saidT > 0) return this.said; this.saidT = 0.15; const g = this.T.g, [x, z] = inCity(this.x, this.z), W = g.world, A = g.atlas;
    if (hypot(x - AXIS[0], z - AXIS[1]) < 90) return (this.said = 'You are here');
    const name = (s: number) => A.label(s, x, z).name.replace(/^[NSEW] /, '').replace(/ (Ave|St|Rd|Blvd|Dr|Pkwy|Ct|Pl|Ter|Ln)$/, ''), l = A.near(x, z, 170).slice(0, 8), a = l[0], b = a && l.find((q) => A.ew[q.s] !== A.ew[a.s] && name(q.s) !== name(a.s));
    if (a && b) return (this.said = `${name(a.s)} and ${name(b.s)}`); if (a) return (this.said = name(a.s)); return (this.said = W.classAt(x, z) === 27 ? 'Lake Michigan' : A.hoodAt(x, z)?.name ?? (W.inPlay(x, z) ? 'Chicago' : 'Off the map'));
  }

  private step(dt: number) {
    const T = this.T, g = T.g, I = g.input; this.t += dt; this.saidT -= dt; if (dt <= 0) return;
    const [f, r] = this.busy ? [0, 0] : I.move(), [nx, nz] = this.n, k = 1 - Math.exp(-(f || r ? 6 : 15) * dt), wx = (nx * f - nz * r) * SPEED, wz = (nz * f + nx * r) * SPEED;
    // From the window left is left of what one sees, so the keys go by the view there.
    let mx = wx, mz = wz; if (this.window) { const [x, z] = inCity(this.x, this.z), dx = x - AXIS[0], dz = z - AXIS[1], l = hypot(dx, dz) || 1; mx = ((dx / l) * f - (dz / l) * r) * SPEED; mz = ((dz / l) * f + (dx / l) * r) * SPEED; }
    this.vx += (mx - this.vx) * k; this.vz += (mz - this.vz) * k; this.x = max(-BX + 0.015, min(BX - 0.015, this.x + this.vx * dt)); this.z = max(-BZ + 0.015, min(BZ - 0.015, this.z + this.vz * dt));
    if (I.hit('KeyV')) { I.eat('KeyV'); this.auto = 0; this.looked = 1; this.window = !this.window; audio.play('step-soft', 0.4); }
    // Once, by itself, the lens lifts and looks out.
    if (!g.store.data.counts['table.seen'] && this.t > 2.6 && !this.auto && !this.looked) { this.auto = 5.2; this.looked = 1; this.window = true; g.store.data.counts['table.seen'] = 1; g.store.touch(); }
    if (this.auto > 0 && (this.auto -= dt) <= 0) { this.auto = 0; this.window = false; }
    if (I.hit('Space') && !this.busy) { I.eat('Space'); const [x, z] = inCity(this.x, this.z), id = this.over(); if (T.carry) { const why = T.out.why(x, z, T.carry); if (why) { g.hud.say(why, 2); audio.play('nope'); } else { this.act = 'put'; this.busy = 0.001; this.done = false; } } else if (id) { this.act = 'take'; this.busy = 0.001; this.done = false; const p = T.out.get(id)!; [this.x, this.z] = onTable(p.x, p.z); } }
    if (this.busy) this.work(dt);
    // A finger over the tiny lantern: whoever does that wants to know what it is like in there.
    if (T.tipped > 0.85 && !this.window && !this.dimmed && (this.over1 += dt) > 0.7) { this.dimmed = true; this.window = true; this.auto = 5; } else if (T.tipped < 0.1) { this.dimmed = false; this.over1 = 0; }
    T.dark += ((this.busy ? 1 : 0.8) - T.dark) * (1 - Math.exp(-2 * dt));
    this.place(dt, false);
  }

  /** Down, let go or take hold, and up again. */
  private work(dt: number) {
    const T = this.T; this.busy += dt; const t = this.busy, put = this.act === 'put'; this.low = ease(t, 0, 0.75) * (1 - ease(t, 1.15, 1.9));
    if (put) this.open = ease(t, 0.8, 1.05) * (1 - ease(t, 1.5, 2.1)); else this.held = ease(t, 0.55, 0.95);
    if (!this.done && t > (put ? 0.78 : 0.95)) {
      this.done = true; const [x, z] = inCity(this.x, this.z);
      if (put) { const id = T.carry!; T.drop(id, x, z, this.a.turn + PI / 2); T.carry = null; this.held = 1; if (!T.g.store.data.counts['table.boom'] && !this.window) { this.auto = 6.4; this.window = true; } } else { const id = this.over(); if (id) { T.lift(id); T.carry = id; } }
    }
    if (put && t > 1.1) this.held = 1 - ease(t, 1.15, 1.8);
    if (t > 2.1) { this.busy = 0; this.act = null; this.low = 0; this.open = 0; this.held = T.carry ? 1 : 0; }
  }

  private place(dt: number, now: boolean) {
    const T = this.T, h = this.hand!, a = this.a, b = this.b, k = now ? 1 : 1 - Math.exp(-6 * dt), [nx, nz] = this.n, [cx, cz] = inCity(this.x, this.z), id = T.carry ?? (this.act ? T.last : null), tall = id && (T.carry || this.act) ? thing(id).high : 0;
    // It goes round the towers, a little above whatever is under it.
    this.roof += (T.blocks.roof(cx, cz, tall ? 45 : 110) - this.roof) * (now ? 1 : 1 - Math.exp(-5 * dt)); this.lat += ((nx ? this.z : this.x) * 0.72 - this.lat) * (now ? 1 : 1 - Math.exp(-2.2 * dt)); this.lift = max(0, this.lift - dt * 0.9);
    const sx = nx ? -nx * (BX + 0.34) : this.x * 0.5 + this.lat * 0.5 - nz * 0.52, sz = nz ? -nz * (BZ + 0.34) : this.z * 0.5 + this.lat * 0.5 + nx * 0.52; E.set(this.x - sx, 0, this.z - sz); const turn = Math.atan2(-E.z, E.x);
    const hover = 0.034 * (1 - this.low) + this.lift * this.lift * 0.16, top = tall / SCALE; a.x = this.x; a.z = this.z; a.y = this.roof * TALL + (this.held > 0.02 ? top : 0) + hover + 0.006 * sin(this.t * 1.7) * (1 - this.low) + (this.held > 0.02 ? 0 : 0.012 * (1 - this.low)) + (this.act === 'take' && this.held <= 0.02 ? top : 0);
    a.turn += Math.atan2(sin(turn - a.turn), Math.cos(turn - a.turn)) * k; a.pitch += ((0.30 + 0.30 * this.held + 0.10 * this.low) - a.pitch) * k; a.pinch = this.held; a.let = this.open; a.tip = 0;
    const near = hypot(cx - AXIS[0], cz - AXIS[1]); a.tip = this.held > 0.02 ? 0 : 1 - ease(near, 60, 190); T.tipped = a.tip > 0.02 ? 1 - ease(near, 22, 75) : 0; if (a.tip > 0) a.y = a.y * (1 - a.tip) + a.tip * (57 * TALL + 0.028 * (1 - T.tipped) + 0.012);
    const e = X.set(sx, TABLE + 0.44, sz).clone(); h.small.visible = this.shown < 0.93; T.things.glass.visible = this.shown < 0.6; /* or the lamp is mirrored in what one looks through */ set(h, false, a, new THREE.Vector3(a.x, TABLE + a.y, a.z), 1, e, 0.16); L.uHand.value.set(a.x, TABLE + a.y + 0.03, a.z, 0.55);
    T.follow(dt, a.x, a.z);
    if (T.held) { T.held.scale.setScalar(1 / SCALE); T.held.position.set(a.x, TABLE + a.y - top + 0.004, a.z); T.held.rotation.y = a.turn + PI / 2; }
    // The big one does the same a little later, and slower to turn.
    const q = now ? 1 : 1 - Math.exp(-dt / BEHIND); this.far = max(0, this.far - dt * 0.42); for (const m of ['x', 'z', 'y', 'pitch', 'pinch', 'let', 'tip'] as const) b[m] += (a[m] - b[m]) * q; b.turn += Math.atan2(sin(a.turn - b.turn), Math.cos(a.turn - b.turn)) * q;
    const [X1, Z1] = inCity(b.x, b.z), base = T.g.world.roughHeight(X1, Z1), y = base + this.roof + (b.y - this.roof * TALL) * SCALE * (this.held > 0.02 || this.low > 0 ? 1 : 1.25) + this.far * this.far * 620, el = new THREE.Vector3(X1 + (sx - b.x) * SCALE, y + 420, Z1 + (sz - b.z) * SCALE);
    h.big.visible = T.tipped < 0.5; set(h, true, b, new THREE.Vector3(X1, y, Z1), SCALE, el, 0.58); if (T.bigHeld) { T.bigHeld.position.set(X1, y - tall + 4, Z1); T.bigHeld.rotation.y = b.turn + PI / 2; }
    U.uOver.value.set(h.big.position.x + Math.cos(b.turn) * 190, h.big.position.y, h.big.position.z - sin(b.turn) * 190, 0.72 * (1 - this.far)); U.uOverD.value.set(Math.cos(b.turn), -sin(b.turn));
  }

  /** Over the table, or at the window with the city in it. */
  private view(dt: number, cam: THREE.PerspectiveCamera): 'all' {
    const T = this.T, g = T.g, [nx, nz] = this.n, o = T.room.position, k = this.fresh ? 1 : 1 - Math.exp(-4 * dt); if (dt > 0 || this.fresh) {
      const back = 0.40, up = 0.60 + this.roof * TALL * 0.8, left = 0.17 + 0.13 * this.held; X.set(this.x - nx * back + nz * left, TABLE + up, this.z - nz * back - nx * left); this.eye.lerp(X, k); X.set(this.x + nx * 0.05, TABLE + 0.03, this.z + nz * 0.05); this.aim.lerp(X, k);
      // At the pane that looks towards the hand, and a lens that takes in the hand and a good part of the arm.
      const [bx, bz] = inCity(this.b.x, this.b.z), far = hypot(bx - AXIS[0], bz - AXIS[1]) > 260 && !T.tipped, dx = far ? bx - AXIS[0] : 700, dz = far ? bz - AXIS[1] : -700, d = hypot(dx, dz), q = this.fresh ? 1 : 1 - Math.exp(-1.8 * dt); const w = Math.atan2(dz, dx), i = Math.floor((w - TURN) / (PI / 4)), m = TURN + ((i + 0.5) * PI) / 4, v = m + max(-0.17, min(0.17, w - m)) /* never behind a post */; X.set(Math.cos(v) * (far ? INNER - 0.34 : -2.1), 1.66, sin(v) * (far ? INNER - 0.34 : -2.1)); this.win.lerp(X, q); X.set(dx, far ? min(300, 135 + this.roof) - FLOOR + 40 : 260, dz); this.winAim.lerp(X, q);
      this.fov += (max(26, min(62, (2 * Math.atan(430 / max(260, d)) * 180) / PI)) - this.fov) * q;
      const to = this.window ? 1 : 0; this.shown += Math.sign(to - this.shown) * min(Math.abs(to - this.shown), dt / 1.5); this.fresh = false;
    }
    const u = ease(this.shown, 0, 1);
    cam.position.lerpVectors(this.eye, this.win, u); cam.position.y += sin(u * PI) * 0.12;
    E.copy(this.aim).sub(this.eye).normalize(); const f = this.winAim.clone().sub(this.win).normalize(); E.lerp(f, u).normalize(); X.copy(cam.position).add(E); M.lookAt(cam.position, X, UP); cam.quaternion.setFromRotationMatrix(M); cam.position.add(o); if (T.shake > 0) { cam.position.y += sin(T.shake * 61) * 0.006 * T.shake; cam.rotation.z += sin(T.shake * 47) * 0.0035 * T.shake; }
    const near = cam.aspect < 1 ? 70 : 50; g.closer.fov = near + (this.fov - near) * u; g.closer.k = 1; return 'all';
  }
  /** How far the lens has gone to the window, 0 to 1. */
  private shown = 0; private dimmed = false; private over1 = 0;
}
const M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
