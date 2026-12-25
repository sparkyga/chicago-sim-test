import * as THREE from 'three';
import { Afloat } from '../anim/afloat';
import type { Motion } from '../anim/clips';
import { Figure } from '../anim/figure';
import { layer, share, turns } from '../anim/layer';
import { Mover, type Beat } from '../anim/mover';
import { WAY } from '../anim/ways';
import { B, Body, type Bone, type V3 } from '../anim/rig';
import { type Part, PARTS } from '../anim/skin';
import { ANKLE, between, cloth, fingers, grab, HIP, nudge, plant, pose as solve, reach, read, stand, toward, type Pose, type Reach } from '../anim/solve';
import type { Look } from '../core/save';
import { pick, TOPS } from './looks';
import { hypot, toward as turnTo } from '../anim/quat';

export { ANKLE, HIP, stand, type Pose };
/** `stand` is everything with ground under the feet: it stands, walks or runs, as fast as `root` moves. `air` is a jump or a fall. */
export type Gait = 'stand' | 'air' | 'swim' | 'fly' | 'ride';
export type Ghost = 'none' | 'limbs' | 'own' | 'legs' | 'all';
export interface Extra {
  /** For `ride`: the pose, or a recorded or keyed movement and the time in it. */
  pose?: Pose; motion?: { motion: Motion; t: number; grip?: number } | null;
  /** The pose is worked out for every frame and goes with something that is drawn in the hands: take it as it is, without easing into it. */
  exact?: boolean;
  /** Whoever gives the pose fades by themselves, with `hold` and `change`: nothing is faded here when hands take hold or let go. */
  steady?: boolean | number;
  /** They get on or off something: hands and feet turn no faster than wrists and ankles do. Whoever sits and steers has both exactly where they belong. */
  astir?: boolean;
  /** Speed upward, for jumps and landings. */
  vy?: number;
  /** Where to look: down, and to the left of where the figure faces. Without it the figure looks around by itself. */
  look?: number; face?: number;
  /** A way to walk: a name from STYLES in anim/gait.ts. */
  style?: string;
  /** Music to walk to: see `Beat` in anim/mover.ts. */
  beat?: Beat | null;
  /** What they stand on, if that moves as a whole, such as a train: its place and turn. The feet go along with it. */
  on?: { x: number; y: number; z: number; a: number } | null;
  /** A gesture of the upper body on top of walking, and the time in it when it begins. */
  over?: { motion: Motion; t: number; fade?: number } | null;
  /** Metres down to the ground, for somebody who flies. */
  high?: number;
}
/** What the hands do while the player walks around with something: places in the frame of the figure, and how they hold it. A hand without a place swings as ever. */
export type Load = Pose['hands'] | (Omit<Partial<Pose>, 'hands'> & { hands: [V3 | null, V3 | null] });

/** Drawn into the shadow map but not on screen, for first person. */
const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
/** Everything but the head, which would be around the camera. */
const OWN: Part[] = PARTS.filter((p) => p !== 'head' && p !== 'eyes' && p !== 'lids');
/** The same without arms, for games that draw a pair of their own around a ball or a racket. */
const LEGS: Part[] = OWN.filter((p) => !/^(upper|fore|hand)/.test(p));
/** What the player sees of the figure while riding in first person. */
const LIMBS: Part[] = ['foreR', 'handR', 'foreL', 'handL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL'];
const { sin, cos, min, max, abs, exp, atan2, PI } = Math;
const V1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const ZERO: V3 = [0, 0, 0], wrap = (a: number) => atan2(sin(a), cos(a));

/** The player's figure: takes a pose, or walks by itself, and shows it on the body of anim/figure.ts. */
export class Avatar {
  readonly figure = new Figure();
  readonly root = this.figure.root;
  /** The bones as they are now, solved, in the frame of `root`. */
  readonly body = new Body();
  protected now: Pose = full(stand());
  private clock = Math.random() * 60;
  private hidden: Ghost = 'none';
  /** Fades from the way the body was before it began to do something else. */
  private was = new Body(); private fade = 1; private over = 0.2; private doing: unknown = '';
  private flaps = new Float32Array(6); private grips = new Float32Array([0.25, 0.25]); private points = new Float32Array(2); private thumbs = new Float32Array(2);
  private blink = 2;
  /** Walks, runs, jumps and stands around. */
  readonly mover: Mover;
  private readonly float = new Afloat();
  /** Height of the ground at a place of the world, or null where there is none. Without it the ground is flat. */
  terrain: ((x: number, z: number) => number | null) | null = null;
  /** Every footfall: 0 is the right foot, the force is 0.4 for a stroll and 1 for a sprint. */
  onstep: ((foot: 0 | 1, force: number, x: number, z: number) => void) | null = null;
  /** A hand comes into the water, at a place of the world. */
  onstroke: ((x: number, z: number) => void) | null = null;

  constructor(look: Look, seed = 5) {
    this.mover = new Mover(seed); this.mover.idles = true; this.mover.own.fill(0); this.mover.own[WAY.out] = 0.03; // the player stands and walks like the recordings; what is special about it they choose themselves
    this.mover.onstep = (f, k, x, z) => { const o = this.base; if (o) { const c = cos(o.a), s = sin(o.a); this.onstep?.(f, k, o.x + x * c + z * s, o.z - x * s + z * c); } else this.onstep?.(f, k, x, z); };
    this.float.onstroke = (_, x, z) => { const R = this.root, a = R.rotation.y; this.onstroke?.(R.position.x + x * cos(a) + z * sin(a), R.position.z - x * sin(a) + z * cos(a)); };
    this.dress(look); solve(this.body, this.now); this.display(0);
  }

  /** Rebuild the figure for a new look. */
  dress(look: Look) { this.clothes = look; this.figure.dress(look, this.coat); }
  private clothes: Look | null = null;
  /** Is there a jacket over it at the moment? */
  coat = false;
  /** Is it cold where the figure stands? Then there is a jacket over short sleeves, whatever the player has chosen to wear under it. */
  wrap(cold: boolean) { if (cold !== this.coat) { this.coat = cold; if (this.clothes && pick(TOPS, this.clothes.top).sleeves !== 'long') this.dress(this.clothes); } }

  private held: THREE.Object3D | null = null;
  /** Put something in the right hand, or take it away. The hand hangs along -y, +x is forward. */
  hold(o: THREE.Object3D | null) { this.held?.removeFromParent(); this.held = o; if (o) this.hand(0).add(o); this.reghost(); }

  private back: THREE.Object3D | null = null;
  /** Hang something on the back, such as the jetpack. */
  wear(o: THREE.Object3D | null) {
    this.back?.removeFromParent();
    this.back = o;
    if (o) { o.position.set(-0.02, 0.05, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); this.part('back').add(o); }
    this.reghost();
  }

  /** Hide the figure from the camera while it still casts a shadow. `own` is for a camera where the eyes are: only the head is gone, with `legs` also the arms. `limbs` keeps arms and legs, for first person on a vehicle. */
  ghost(mode: Ghost) {
    if (mode === this.hidden) return;
    this.hidden = mode;
    this.figure.only(mode === 'none' ? null : mode === 'limbs' ? LIMBS : mode === 'own' ? OWN : mode === 'legs' ? LEGS : []);
    // And whatever hangs on it.
    for (const [n, g] of Object.entries(this.figure.sockets)) {
      const off = mode === 'all' || (mode === 'limbs' && !LIMBS.includes(n as Part)) || (mode === 'own' && n === 'head') || (mode === 'legs' && !LEGS.includes(n as Part) && n !== 'torso' && n !== 'back');
      g.traverse((o) => { if (o instanceof THREE.Mesh) { o.userData.mat ??= o.material; o.material = off ? GHOST : o.userData.mat; } });
    }
    this.figure.masks();
  }
  /** Apply the current mode again after parts were added. */
  private reghost() { const m = this.hidden; this.hidden = m === 'none' ? 'all' : 'none'; this.ghost(m); }

  /** A gesture that somebody makes who sits, on top of the pose. */
  top: { motion: Motion; t: number; long: number } | null = null;
  private topped() { const o = this.top; if (o) layer(this.body, o.motion, o.t, share(o.t, o.long), this.tops); }
  private tops = turns();
  /** What the hands do while the player walks around carrying something, or null. */
  carrying: Load | null = null;

  /** Move toward the pose for what the player is doing. Put `root` where it belongs before: walking takes its speed from there. */
  update(dt: number, gait: Gait, _speed: number, extra: Extra = {}) {
    this.clock += dt; this.step = dt; this.told = this.telling; this.telling = false;
    this.wasX = this.root.position.x; this.wasZ = this.root.position.z;
    const m = extra.motion, b = this.body, p = this.now;
    if (gait === 'ride' && m) {
      this.turnTo(m.motion);
      m.motion.sample(m.t, b); b.solve();
      const c = m.motion.grips; this.free(); p.grip = this.both; this.both[0] = m.grip ?? c?.[0] ?? 0.35; this.both[1] = m.grip ?? c?.[1] ?? 0.35; p.point = m.motion.points && this.aimed(m.motion.points); this.topped();
    } else if (gait === 'ride') {
      const q = extra.pose!;
      if (extra.steady) { if (this.doing !== 'steady') { if (this.doing) this.change(extra.steady === true ? 0.2 : extra.steady); this.doing = 'steady'; } ease(p, q, 1); this.posed(!!extra.astir); return; }
      const other = this.turnTo(`ride${signature(q)}`), leap = extra.exact && !other && max(gap(p.hands[0], q.hands[0]), gap(p.hands[1], q.hands[1]), gap(p.hip, q.hip)) > 0.45;
      if (leap) this.change(0.2); // from one thing to another after all
      ease(p, q, other || extra.exact ? 1 : 1 - exp(-22 * dt));
      this.posed(true); return;
    } else { // on the way
      this.track(dt, extra);
      const kind = gait === 'air' ? 'stand' : gait, landed = kind === 'stand' && this.doing === 'fly';
      // The engine takes over the body in whatever pose it is; into the water and into the air it is faded.
      if (kind !== this.doing) { if (kind === 'stand') {
        // What hands were told on an earlier walk is long over: without this they were back there for a picture.
        this.kept = 0; if (!this.told) this.grown = 0;
        if (this.doing && this.doing !== 'swim') { this.mover.adopt(b); this.fade = 1; } else { this.mover.reset(); if (this.doing) this.change(0.4); } this.doing = kind; } else { this.turnTo(kind); if (kind === 'swim') this.over = 0.35; this.float.reset(); } }
      this.free();
      if (kind === 'stand') this.walk(dt, gait === 'air', extra, landed);
      else {
        if (gait === 'swim') this.float.swim(b, dt, this.f, this.r); else { this.float.fly(b, dt, this.f, this.r, extra.vy ?? 0, this.af, this.ar, this.turning, extra.high); this.vyWas = extra.vy ?? 0; } // how fast it came down, for the landing
        p.grip = this.both; this.both[0] = this.both[1] = this.float.grip;
      }
      this.load(dt, gait);
    }
    this.blended(dt); this.display(dt);
  }
  /** A pose at a place that the figure has yet to get to. As long as whoever calls moves `root` along there are real steps below, already on the way down into the pose: nobody glides there with still feet. */
  arrive(dt: number, pose: Pose) {
    const R = this.root.position, way = hypot(R.x - this.wasX, R.z - this.wasZ), low = HIP - pose.hip[1];
    if (dt <= 0 || way > 1 || way / dt < 0.4) { this.update(dt, 'ride', 0, { pose }); return; }
    this.update(dt, 'stand', way / dt);
    if (low > 0.02 || abs(pose.lean) > 0.05) this.adjust((p) => { p.hip[1] -= 0.6 * low; p.lean += 0.6 * pose.lean; });
  }
  /** Where `root` was in the picture before. */
  private wasX = 0; private wasZ = 0;
  private both: [number, number] = [0.35, 0.35]; private step = 0;
  private ends: [number, number] = [0, 0];
  private aimed(p: readonly [number, number]) { this.ends[0] = p[0]; this.ends[1] = p[1]; return this.ends; }
  /** Nothing in the hands and nothing to point at, until somebody says so. */
  private free() { const p = this.now; for (const i of [0, 1] as const) { p.bend![i] = p.bar![i] = p.palm![i] = p.tips![i] = null; } p.grip = p.point = p.thumb = p.hold = undefined; p.seat = false; }

  // ---- where it is and how it moves ----
  private base: NonNullable<Extra['on']> | null = null;
  private X = 0; private Y = 0; private Z = 0; private yaw = 0; private vx = 0; private vz = 0; private vyWas = 0;
  /** Speed ahead and to the right, how that changes, and how fast it turns to the left. */
  private f = 0; private r = 0; private af = 0; private ar = 0; private turning = 0;
  private track(dt: number, extra: Extra) {
    const R = this.root.position, o = extra.on ?? null, a = this.root.rotation.y - PI / 2;
    let x = R.x, y = R.y, z = R.z, yaw = a, fresh = !this.base !== !o || !ROAMS.has(this.doing);
    if (o) { const c = cos(o.a), s = sin(o.a), dx = x - o.x, dz = z - o.z; x = dx * c - dz * s; z = dx * s + dz * c; y -= o.y; yaw -= o.a; }
    this.base = o;
    if (dt > 0) {
      if (hypot(x - this.X, z - this.Z) > 1.2 + 70 * dt) fresh = true; // put somewhere else
      const vx = fresh ? 0 : (x - this.X) / dt, vz = fresh ? 0 : (z - this.Z) / dt, k = 1 - exp(-dt / 0.06), S = sin(yaw), C = cos(yaw), ax = fresh ? 0 : (vx - this.vx) / dt, az = fresh ? 0 : (vz - this.vz) / dt;
      this.turning += ((fresh ? 0 : wrap(yaw - this.yaw) / dt) - this.turning) * k; this.af += (-ax * S - az * C - this.af) * k; this.ar += (ax * C - az * S - this.ar) * k;
      this.vx = vx; this.vz = vz; this.f = -vx * S - vz * C; this.r = vx * C - vz * S;
    }
    this.X = x; this.Y = y; this.Z = z; this.yaw = yaw;
  }

  /** On the ground and in the air: the engine of anim/mover.ts. */
  private walk(dt: number, air: boolean, extra: Extra, landed: boolean) {
    const m = this.mover, g = m.go, l = this.carrying;
    g.x = this.X; g.y = this.Y; g.z = this.Z; g.yaw = this.yaw; g.vx = this.vx; g.vz = this.vz; g.vy = extra.vy ?? 0; g.style = extra.style ?? 'plain'; g.beat = extra.beat ?? null; g.floor = this.base ? null : this.terrain;
    const at = l && !Array.isArray(l) ? l.hands : l;
    const e = 1 - exp(-13 * dt); g.hands[1] += ((at?.[1] ? 1 : 0) - g.hands[1]) * e; g.hands[0] += ((at?.[0] ? 1 : this.held ? 0.55 : 0) - g.hands[0]) * e;
    if (extra.look === undefined && extra.face === undefined) g.look = null; else { g.look = this.sight; this.sight.pitch = -(extra.look ?? 0); this.sight.yaw = extra.face ?? 0; }
    if (landed) { g.ground = false; g.vy = min(-1.5, this.vyWas * (1 + 0.45 * min(1, max(0, (-this.vyWas - 5) / 5)))); /* two full tanks on the back */ m.update(1e-4); g.vy = 0; this.change(this.vyWas < -5 ? 0.07 : 0.16); } // down from the air with the jetpack: the knees give, the more the faster, and a long fade would hide it
    this.vyWas = g.vy; g.ground = !air;
    const over = extra.over ?? null;
    if (over !== this.gesture) { if (over) m.play(over.motion, { upper: true, from: over.t, fade: over.fade ?? 0.16, out: 0.35 }); else m.stop(0.3); this.gesture = over; }
    m.update(dt);
    this.body.copy(m.body);
    if (!l && this.laden) { this.laden = 0; this.kept = 1; }
    this.mixed = this.kept > 0;
    if (this.kept > 0) { // hands that were told where to be until now find their way back
      this.kept = max(0, this.kept - dt / 0.28);
      const k = this.kept * this.kept * (3 - 2 * this.kept), q = this.body.q, o = this.last.q;
      for (let i = B.spine; i < B.thighR; i++) toward(q, q, o, k, i * 4, i * 4, i * 4);
      this.body.solve();
    }
    this.grown = max(0, this.grown - dt / 0.12);
    const G = this.gesture?.motion; // it has its own hands; whoever runs makes loose fists
    if (G || m.running) { this.now.grip = this.both; for (const i of [0, 1] as const) this.both[i] = !i && this.held ? 0.85 : G ? G.grips?.[i] ?? 0.3 : 0.72; }
    if (G?.points) this.now.point = this.aimed(G.points);
  }
  private sight = { yaw: 0, pitch: 0 }; private gesture: NonNullable<Extra['over']> | null = null;

  /** Hands around whatever is carried. */
  private laden = 0;
  private load(dt: number, gait: Gait) {
    const l = this.carrying, q = l && (Array.isArray(l) ? null : l);
    if (l) this.laden = min(1, this.laden + dt / 0.22);
    if (!l || gait === 'swim' || gait === 'fly') return;
    const p = this.now, k = this.laden * this.laden * (3 - 2 * this.laden), at = q ? q.hands : l as Pose['hands'];
    for (const i of [0, 1] as const) {
      const a = at[i];
      if (!a) continue;
      p.bar![i] = q?.bar?.[i] ?? null; p.palm![i] = q?.palm?.[i] ?? (q?.bar?.[i] ? null : IN[i]); p.tips![i] = q?.tips?.[i] ?? (q?.bar?.[i] ? null : AHEAD); p.bend![i] = q?.bend?.[i] ?? null;
      const h = this.now.hands[i]; h[0] = a[0]; h[1] = a[1]; h[2] = a[2];
      p.grip = q?.grip ?? this.half; grab(REACH, p, i); REACH.k = k; reach(this.body, i, REACH);
    }
    this.last.copy(this.body);
  }
  private half: [number, number] = [0.35, 0.35];

  /** Do in this picture what another figure does, down to the fingers and the eyelids. Its `root` belongs to whoever calls this. */
  mimic(o: Avatar, dt: number) {
    const F = this.figure, f = o.figure; this.clock += dt; this.step = dt; this.turnTo('mimic');
    this.body.copy(o.body); this.blended(dt);
    F.bend.more.set(f.bend.more); this.grips.set(o.grips); this.points.set(o.points); this.thumbs.set(o.thumbs); this.flaps.set(o.flaps); F.shut = f.shut; F.set(this.body);
  }

  /** Doing something else than before? Then the limbs find their way instead of jumping. */
  private turnTo(what: unknown) { if (what === this.doing) return false; if (this.doing) this.change(typeof what === 'string' ? 0.22 : 0.28); this.doing = what; return true; }

  /** Give the figure another place and turn while its body stays where it is in the world, for whoever poses it in another frame from now on. */
  rebase(p: THREE.Vector3, q: THREE.Quaternion) {
    const R = this.root, back = Q1.copy(q).conjugate();
    for (const b of this.fade < 1 ? [this.body, this.was] : [this.body]) {
      V1.fromArray(b.hips).multiplyScalar(R.scale.x).applyQuaternion(R.quaternion).add(R.position).sub(p).applyQuaternion(back); b.hips[0] = V1.x; b.hips[1] = V1.y; b.hips[2] = V1.z;
      Q2.fromArray(b.q, 0).premultiply(R.quaternion).premultiply(back); b.q[0] = Q2.x; b.q[1] = Q2.y; b.q[2] = Q2.z; b.q[3] = Q2.w; b.solve();
    }
    R.position.copy(p); R.quaternion.copy(q);
  }

  /** Let the body find its way from where it is now to whatever comes next, in this many seconds. */
  change(seconds: number) { this.was.copy(this.body); this.fade = 0; this.over = seconds; this.treads[0] = this.treads[1] = -1; }
  /** Whether each foot takes a step on the way, and which goes first, settled in the first picture of a change: -1 not yet. */
  private readonly treads: [number, number] = [-1, -1];

  /** How hands and feet were turned in the last picture, against forearm and shin, and when that was. */
  private readonly ends4 = new Float32Array(16); private endsAt = -1;
  /** A hand that takes hold of a bar and a foot that finds a step may have to turn half round for it. That takes a moment: no wrist and no ankle flips over from one picture to the next. */
  private wrists(dt: number) {
    const b = this.body, E = this.ends4, known = dt > 0 && this.clock - this.endsAt < 1.5 * dt, most = 34 * dt; let late = false;
    for (let k = 0; k < 4; k++) {
      const o = ENDS[k] * 4, e = k * 4, d = min(1, abs(E[e] * b.q[o] + E[e + 1] * b.q[o + 1] + E[e + 2] * b.q[o + 2] + E[e + 3] * b.q[o + 3])), a = 2 * Math.acos(d);
      if (known && a > most) { turnTo(E, e, b.q, o, most / a); for (let i = 0; i < 4; i++) b.q[o + i] = E[e + i]; late = true; } else for (let i = 0; i < 4; i++) E[e + i] = b.q[o + i];
    }
    this.endsAt = this.clock; if (late) b.solve();
  }

  private posed(own = false) {
    const b = this.body, p = this.now, breath = sin(this.clock * 1.75), dt = this.step;
    // Breathing: the chest opens and the shoulders come up a little. Hands and feet stay where they are.
    const c = p.chest!, s = p.shrug!;
    c[1] -= 0.012 * breath; s[0][0] += 0.018 * breath; s[1][0] += 0.018 * breath;
    solve(b, p, this.floor); this.topped();
    c[1] += 0.012 * breath; s[0][0] -= 0.018 * breath; s[1][0] -= 0.018 * breath;
    this.blended(dt); if (own) this.wrists(dt);
    this.display(dt);
  }
  /** Height of the ground under the feet in the frame of the figure, or null for none. */
  floor: number | null = 0;

  private blended(dt: number) {
    if (this.fade >= 1) return;
    const first = this.fade === 0;
    this.fade = min(1, this.fade + dt / this.over);
    const k = this.fade * this.fade * (3 - 2 * this.fade), b = this.body, w = this.was;
    if (k >= 1) return;
    // Each joint goes the shorter way. When what it goes to moves on so far meanwhile that the other way has become the shorter one, an arm would fly to its far side in one picture: then the fade begins again from what one sees.
    if (this.torn(first) && k < 0.97) { w.copy(this.seen); this.over = max(0.24, this.over * (1 - this.fade)); this.fade = min(1, dt / this.over); this.torn(true); const j = this.fade * this.fade * (3 - 2 * this.fade); between(w, b, b, j, this.treads); } else between(w, b, b, k, this.treads);
    this.seen.copy(b);
  }
  private readonly seen = new Body(); private readonly aims = new Float32Array(B.thighR * 4); private readonly ways = new Int8Array(B.thighR);
  /** Has a joint of the upper body changed the way round since the last picture? The same turn can be written with either sign, so what it goes to is compared with itself as well. */
  private torn(first: boolean): boolean {
    const q = this.body.q, w = this.was.q, l = this.aims, W = this.ways; let torn = false;
    for (let i = B.spine; i < B.thighR; i++) {
      let same = 0, d = 0; for (let e = i * 4; e < i * 4 + 4; e++) { same += l[e] * q[e]; d += w[e] * q[e]; l[e] = q[e]; }
      const way = first ? (d < 0 ? -1 : 1) : W[i] * (same < 0 ? -1 : 1), now = d < 0 ? -1 : 1; if (way !== now) torn = true; W[i] = now;
    }
    return torn;
  }

  /** Fingers, cloth, eyes, and off to the graphics card. */
  private display(dt: number) {
    const F = this.figure, p = this.now, k = dt > 0 ? 1 - exp(-16 * dt) : 1;
    for (const i of [0, 1] as const) {
      const g = p.grip?.[i] ?? (p.bar?.[i] ? 0.92 : !i && this.held ? 0.85 : p.palm?.[i] ? 0.08 : 0.27);
      this.grips[i] += (g - this.grips[i]) * k; this.points[i] += ((p.point?.[i] ?? 0) - this.points[i]) * k; this.thumbs[i] += ((p.thumb?.[i] ?? 0) - this.thumbs[i]) * k;
      fingers(F.bend, i, this.grips[i], this.points[i], this.thumbs[i]);
    }
    cloth(F.bend, this.body, this.flaps, dt);
    this.blink -= dt; if (this.blink < -0.12) this.blink = 1.5 + Math.random() * 4.5; F.shut = this.blink < 0;
    F.set(this.body);
  }

  /** Change the pose for this frame, on top of whatever the body is doing: hands, elbows, how it leans and turns, how low it is. Only what `f` changes counts. */
  adjust(f: (p: Pose) => void) {
    const b = this.body, p = this.now, o = this.asked; this.telling = true;
    if (this.mixed) { b.copy(this.mover.body); if (this.fade < 1) between(this.was, b, b, this.fade * this.fade * (3 - 2 * this.fade), this.treads); this.mixed = false; } // the way back is only for hands that nobody guides any more
    p.hands = [[0, 0, 0], [0, 0, 0]]; p.feet = [[0, 0, 0], [0, 0, 0]]; p.hip = [0, 0, 0]; this.free();
    read(b, p);
    o.lean = p.lean; o.twist = p.twist!; o.look = p.look!; o.face = p.face!;
    for (let i = 0; i < 3; i++) { o.hip[i] = p.hip[i]; for (const k of [0, 1]) { o.hands[k][i] = p.hands[k][i]; o.feet[k][i] = p.feet[k][i]; } }
    f(p);
    this.grown = min(1, this.grown + (2 * this.step) / 0.12); // some of it has just been taken away in `walk`
    const on = this.grown * this.grown * (3 - 2 * this.grown) * (this.fade < 1 ? this.fade : 1);
    const bow = (p.lean - o.lean) * on, turn = (p.twist! - o.twist) * on, down = (p.look! - o.look) * on, left = (p.face! - o.face) * on, off = (a: V3, c: V3) => abs(a[0] - c[0]) + abs(a[1] - c[1]) + abs(a[2] - c[2]) > 1e-4, moved = off(p.hip, o.hip), feet = off(p.feet[0], o.feet[0]) || off(p.feet[1], o.feet[1]);
    if (moved || feet || abs(bow) + abs(turn) + abs(down) + abs(left) > 1e-4) {
      for (const i of [0, 1]) FEET[i].set(b.w.subarray((i ? B.footL : B.footR) * 4, (i ? B.footL : B.footR) * 4 + 4));
      for (let i = 0; i < 3; i++) b.hips[i] += (p.hip[i] - o.hip[i]) * on;
      // The back takes the turn and the lean, and the head keeps looking where it did.
      nudge(b, B.spine, -bow * 0.55, turn * 0.42); nudge(b, B.chest, -bow * 0.45, turn * 0.58); nudge(b, B.neck, (bow - down * 0.6) * 0.45, (left - turn) * 0.45); nudge(b, B.head, (bow - down * 0.6) * 0.55, (left - turn) * 0.55);
      b.solve();
      if (moved || feet) for (const i of [0, 1] as const) plant(b, i, p.feet[i], FEET[i]);
    }
    for (const i of [0, 1] as const) if (off(p.hands[i], o.hands[i]) || p.bend![i] || p.bar![i] || p.palm![i] || p.tips![i]) { grab(REACH, p, i); REACH.k = on; reach(b, i, REACH); }
    this.last.copy(b); this.kept = 1;
    this.display(0);
  }
  private readonly asked = { hip: [0, 0, 0] as V3, hands: [[0, 0, 0], [0, 0, 0]] as [V3, V3], feet: [[0, 0, 0], [0, 0, 0]] as [V3, V3], lean: 0, twist: 0, look: 0, face: 0 };
  /** How the body was after the last change from outside, how much of that is left, and how much of a change counts so far. */
  private last = new Body(); private kept = 0; private grown = 0; private mixed = false;
  /** Somebody changed the pose in this picture, and in the one before. */
  private telling = false; private told = false;

  /** A joint in the frame of the figure. */
  joint(name: Bone, out: V3 = [0, 0, 0]): V3 { const i = B[name] * 3, p = this.body.p; out[0] = p[i]; out[1] = p[i + 1]; out[2] = p[i + 2]; return out; }

  /** Something to hold or to look at: its place and turn are in the frame of the figure. The hand itself for holding things. */
  hand(i: 0 | 1): THREE.Object3D { return this.figure.sockets[i ? 'handL' : 'handR']; }
  /** One part of the figure by its name, such as 'head', for whoever wants to hide it for a while. */
  part(name: string): THREE.Object3D { return this.figure.sockets[name]; }

  /** Jump straight to a pose, for portraits, vehicle changes, and those who work out every frame themselves. These give `dt` too, then hands that let go or take hold do so within a moment. */
  snap(p: Pose, dt = 0) {
    const s = `snap${signature(p)}`;
    if (dt && typeof this.doing === 'string' && this.doing.startsWith('snap')) { if (s !== this.doing) this.change(0.15); } else this.fade = 1;
    this.doing = s; this.step = dt; ease(this.now, p, 1); this.posed();
  }
  /** Nothing hidden. */
  whole() { for (const s of Object.values(this.figure.sockets)) s.visible = true; this.hidden = 'all'; this.ghost('none'); }
}
/** Hands and feet. */
const ENDS = [B.handR, B.handL, B.footR, B.footL];
/** Kinds of `doing` in which the figure moves by itself. */
const ROAMS = new Set<unknown>(['stand', 'swim', 'fly']);
const REACH: Reach = { at: [0, 0, 0] }, FEET = [new Float32Array(4), new Float32Array(4)], IN: V3[] = [[0, 0, -1], [0, 0, 1]], AHEAD: V3 = [1, 0.15, 0];

const gap = (a: V3, b: V3) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Which of the wishes that cannot be mixed are there. */
const signature = (p: Pose) => [p.bend, p.bar, p.palm, p.tips].map((q) => (q ? `${q[0] ? 1 : 0}${q[1] ? 1 : 0}` : '')).join('.') + (p.seat ? 's' : '');

/** A pose with every number in it, for mixing. */
function full(p: Pose): Pose {
  const v = (a: V3 = ZERO): V3 => [a[0], a[1], a[2]], two = (a: [number, number] = [0, 0]): [number, number] => [a[0], a[1]];
  return { hip: v(p.hip), lean: p.lean, twist: p.twist ?? 0, look: p.look ?? 0, face: p.face ?? 0, tilt: p.tilt ?? 0, hands: [v(p.hands[0]), v(p.hands[1])], feet: [v(p.feet[0]), v(p.feet[1])], toe: two(p.toe), hips: v(p.hips), spine: v(p.spine), chest: v(p.chest), shrug: [two(p.shrug?.[0]), two(p.shrug?.[1])], elbow: two(p.elbow), knee: two(p.knee), out: two(p.out), edge: two(p.edge), bend: [null, null], bar: [null, null], palm: [null, null], tips: [null, null], grip: p.grip, point: p.point, thumb: p.thumb, hold: p.hold, seat: p.seat };
}
/** Bring `n` nearer to `p` by the share k, without making anything new. */
function ease(n: Pose, p: Pose, k: number) {
  const one = (a: number, b = 0) => a + (b - a) * k, v = (a: V3 | [number, number], b: V3 | [number, number] | undefined) => { for (let i = 0; i < a.length; i++) a[i] = one(a[i], b?.[i]); };
  v(n.hip, p.hip); n.lean = one(n.lean, p.lean); n.twist = one(n.twist!, p.twist); n.look = one(n.look!, p.look); n.face = one(n.face!, p.face); n.tilt = one(n.tilt!, p.tilt);
  for (const i of [0, 1] as const) { v(n.hands[i], p.hands[i]); v(n.feet[i], p.feet[i]); v(n.shrug![i], p.shrug?.[i]); }
  v(n.toe!, p.toe); v(n.hips!, p.hips); v(n.spine!, p.spine); v(n.chest!, p.chest); v(n.elbow!, p.elbow); v(n.knee!, p.knee); v(n.out!, p.out); v(n.edge!, p.edge);
  // These are directions: the new one counts at once, and the body fades over when they come and go.
  for (const i of [0, 1] as const) { n.bend![i] = p.bend?.[i] ?? null; n.bar![i] = p.bar?.[i] ?? null; n.palm![i] = p.palm?.[i] ?? null; n.tips![i] = p.tips?.[i] ?? null; }
  n.grip = p.grip; n.point = p.point; n.thumb = p.thumb; n.hold = p.hold; n.seat = p.seat;
}
