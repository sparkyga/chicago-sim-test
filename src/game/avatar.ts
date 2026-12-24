import * as THREE from 'three';
import type { Motion } from '../anim/clips';
import { Figure } from '../anim/figure';
import { B, Body, type V3 } from '../anim/rig';
import { J, type Part, PARTS } from '../anim/skin';
import { ANKLE, between, cloth, fingers, grab, head, HIP, nudge, pose as solve, reach, read, stand, step, wish, type Pose, type Reach, type Step } from '../anim/solve';
import type { Look } from '../core/save';

export { ANKLE, HIP, stand, type Pose };
export type Gait = 'stand' | 'air' | 'swim' | 'fly' | 'ride';
export interface Extra {
  /** For `ride`: the pose, or a recorded or keyed movement and the time in it. */
  pose?: Pose; motion?: { motion: Motion; t: number; /** How far the hands are closed, both or right and left. */ grip?: number | readonly [number, number] } | null;
  vy?: number; turn?: number; look?: number; slope?: number;
}

/** Drawn into the shadow map but not on screen, for first person. */
const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
/** What the player sees of the figure while riding in first person. */
const LIMBS: Part[] = ['foreR', 'handR', 'foreL', 'handL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL'];
const { sin, cos, min, max, abs, exp, PI } = Math;
const ZERO: V3 = [0, 0, 0];

/** The player's figure: takes a pose, or walks by itself, and shows it on the body of anim/figure.ts. */
export class Avatar {
  readonly figure = new Figure();
  readonly root = this.figure.root;
  /** The bones as they are now, solved, in the frame of `root`. */
  readonly body = new Body();
  protected now: Pose = full(stand());
  private phase = 0; private clock = Math.random() * 60;
  private hidden: 'none' | 'limbs' | 'all' = 'none';
  /** Fades from the way the body was before it began to do something else. */
  private was = new Body(); private fade = 1; private over = 0.2; private doing: unknown = '';
  private flaps = new Float32Array(6); private grips = new Float32Array([0.25, 0.25]); private points = new Float32Array(2);
  private blink = 2;

  constructor(look: Look) { this.dress(look); solve(this.body, this.now); this.display(0); }

  /** Rebuild the figure for a new look. */
  dress(look: Look) { this.figure.dress(look); }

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

  /** Hide the figure from the camera while it still casts a shadow. `limbs` keeps arms and legs, for first person on a vehicle. */
  ghost(mode: 'none' | 'limbs' | 'all') {
    if (mode === this.hidden) return;
    this.hidden = mode;
    this.figure.only(mode === 'none' ? null : mode === 'limbs' ? LIMBS : []);
    // And whatever hangs on it.
    for (const [n, g] of Object.entries(this.figure.sockets)) {
      const off = mode === 'all' || (mode === 'limbs' && !LIMBS.includes(n as Part));
      g.traverse((o) => { if (o instanceof THREE.Mesh) { o.userData.mat ??= o.material; o.material = off ? GHOST : o.userData.mat; } });
    }
    this.figure.masks();
  }
  /** Apply the current mode again after parts were added. */
  private reghost() { const m = this.hidden; this.hidden = m === 'none' ? 'all' : 'none'; this.ghost(m); }

  /** Where the hands stay while the player walks around carrying something, or null. */
  carrying: Pose['hands'] | null = null;

  /** Move toward the pose for what the player is doing. */
  update(dt: number, gait: Gait, speed: number, extra: Extra = {}) {
    this.clock += dt;
    const m = extra.motion;
    if (m) {
      this.turnTo(m.motion);
      m.motion.sample(m.t, this.body); this.body.solve();
      const g = this.now, c = m.motion.grips, h = m.grip; g.grip = this.both; for (const i of [0, 1] as const) this.both[i] = (typeof h === 'number' ? h : h?.[i]) ?? c?.[i] ?? 0.35; g.point = undefined;
      this.blended(dt); this.display(dt);
      return;
    }
    let p: Pose, rate = 16;
    if (gait === 'ride') { p = extra.pose!; rate = 22; } else { p = this.gait(dt, gait, speed, extra); rate = this.rate; }
    if (this.carrying && gait !== 'ride') p = { ...p, hands: this.carrying };
    const other = this.turnTo(`${gait === 'ride' ? 'ride' : 'walk'}${signature(p)}`);
    ease(this.now, p, other ? 1 : 1 - exp(-rate * dt));
    this.solve(dt);
  }
  private rate = 16; private both: [number, number] = [0.35, 0.35];
  /** Doing something else than before? Then the limbs find their way instead of jumping. */
  private turnTo(what: unknown) { if (what === this.doing) return false; if (this.doing) this.change(typeof what === 'string' ? 0.22 : 0.28); this.doing = what; return true; }

  /** Let the body find its way from where it is now to whatever comes next, in this many seconds. */
  change(seconds: number) { this.was.copy(this.body); this.fade = 0; this.over = seconds; }

  private solve(dt: number) {
    const b = this.body, p = this.now, breath = sin(this.clock * 1.75);
    // Breathing: the chest opens and the shoulders come up a little. Hands and feet stay where they are.
    const c = p.chest!, s = p.shrug!;
    c[1] -= 0.012 * breath; s[0][0] += 0.018 * breath; s[1][0] += 0.018 * breath;
    solve(b, p, this.floor);
    c[1] += 0.012 * breath; s[0][0] -= 0.018 * breath; s[1][0] -= 0.018 * breath;
    this.blended(dt);
    this.display(dt);
  }
  /** Height of the ground under the feet in the frame of the figure, or null for none. */
  floor: number | null = 0;

  private blended(dt: number) {
    if (this.fade >= 1) return;
    this.fade = min(1, this.fade + dt / this.over);
    const k = this.fade * this.fade * (3 - 2 * this.fade), b = this.body, w = this.was;
    if (k < 1) between(w, b, b, k);
  }

  /** Fingers, cloth, eyes, and off to the graphics card. */
  private display(dt: number) {
    const F = this.figure, p = this.now, k = dt > 0 ? 1 - exp(-16 * dt) : 1;
    for (const i of [0, 1] as const) {
      const g = p.grip?.[i] ?? (p.bar?.[i] ? 0.92 : !i && this.held ? 0.85 : p.palm?.[i] ? 0.08 : 0.27);
      this.grips[i] += (g - this.grips[i]) * k; this.points[i] += ((p.point?.[i] ?? 0) - this.points[i]) * k;
      fingers(F.bend, i, this.grips[i], this.points[i]);
    }
    cloth(F.bend, this.body, this.flaps, dt);
    this.blink -= dt; if (this.blink < -0.12) this.blink = 1.5 + Math.random() * 4.5; F.shut = this.blink < 0;
    F.set(this.body);
  }

  /** Change the pose for this frame, on top of whatever the body is doing: hands, elbows, twist. */
  adjust(f: (p: Pose) => void) { f(this.now); this.doing = ''; this.solve(0); }

  /** Something to hold or to look at: its place and turn are in the frame of the figure. The hand itself for holding things. */
  hand(i: 0 | 1): THREE.Object3D { return this.figure.sockets[i ? 'handL' : 'handR']; }
  /** One part of the figure by its name, such as 'head', for whoever wants to hide it for a while. */
  part(name: string): THREE.Object3D { return this.figure.sockets[name]; }

  /** Jump straight to a pose, for portraits, vehicle changes, and those who work out every frame themselves. */
  snap(p: Pose) { this.doing = ''; this.fade = 1; ease(this.now, p, 1); this.solve(0); }
  /** Nothing hidden. */
  whole() { for (const s of Object.values(this.figure.sockets)) s.visible = true; this.hidden = 'all'; this.ghost('none'); }

  /** The moves of V1, until the engine takes over. */
  private gait(dt: number, gait: Gait, speed: number, extra: Extra): Pose {
    const t = this.clock;
    let p: Pose;
    this.rate = 16;
    if (gait === 'air') {
      const up = max(-1, min(1, (extra.vy ?? 0) / 6));
      p = { hip: [0, HIP + 0.02, 0], lean: 0.14, hands: [[0.12, 1.15 - up * 0.1, 0.5], [0.12, 1.15 - up * 0.1, -0.5]], feet: [[0.16, 0.26 + 0.1 * up, 0.1], [-0.12, 0.12, -0.1]], toe: [-0.2, -0.5] };
      this.rate = 11;
    } else if (gait === 'swim') {
      this.phase += dt * (1.6 + speed * 0.9);
      const a = sin(this.phase * 2), b = cos(this.phase * 2), l = 0.35 + 0.25 * min(1, speed / 2);
      p = { hip: [-0.12, HIP, 0], lean: l, hands: [[0.42 + 0.16 * b, 1.24, 0.34 + 0.22 * a], [0.42 + 0.16 * b, 1.24, -0.34 - 0.22 * a]], feet: [[-0.3 - l * 0.3, 0.2 + 0.12 * a, 0.12], [-0.3 - l * 0.3, 0.2 - 0.12 * a, -0.12]], toe: [-0.9, -0.9] };
    } else if (gait === 'fly') {
      const s = min(1, speed / 22), w = sin(t * 2.3) * 0.02;
      p = { hip: [-0.1 * s, HIP + 0.02, 0], lean: 0.1 + 0.75 * s, look: -0.5 * s, hands: [[0.17 + 0.1 * s, 1.06 - 0.16 * s, 0.3], [0.17 + 0.1 * s, 1.06 - 0.16 * s, -0.3]], feet: [[-0.12 - 0.5 * s, 0.16 + 0.16 * s + w, 0.1], [-0.2 - 0.55 * s, 0.12 + 0.22 * s - w, -0.1]], toe: [-0.6, -0.7] };
      this.rate = 7;
    } else if (speed < 0.3) { p = stand(); this.rate = 10; } else {
      const run = max(0, min(1, (speed - 4.4) / 3)), stride = 0.62 + speed * 0.19, plant = 0.62 - 0.27 * run;
      this.phase = (this.phase + (speed * dt) / (stride * 2)) % 1;
      const foot = (f: number): V3 => {
        const u = ((f % 1) + 1) % 1, h = stride * plant;
        if (u < plant) return [h * (0.5 - u / plant), ANKLE + max(0, u / plant - 0.75) * 0.24, -max(0, u / plant - 0.7) * 1.6];
        const v = (u - plant) / (1 - plant), e = v * v * (3 - 2 * v);
        return [h * (e - 0.5), ANKLE + sin(v * PI) * (0.11 + 0.26 * run) + 0.06 * (1 - v), -0.5 * (1 - v) + 0.25 * v];
      };
      const a = foot(this.phase), b = foot(this.phase + 0.5), sw = sin(this.phase * 6.2832 + 0.9), amp = 0.2 + 0.14 * run, bob = abs(cos(this.phase * 6.2832)) * (0.02 + 0.05 * run), arm = (s: number): V3 => run > 0.3 ? [0.1 + s * amp, 1.13 + s * 0.13, 0.25] : [0.03 + s * amp * 1.05, 0.9 + abs(s) * 0.05, 0.25], [r, l] = [arm(-sw), arm(sw)];
      p = { hip: [0, HIP - 0.02 - 0.05 * run + bob, 0], lean: 0.04 + 0.2 * run, twist: sw * (0.09 + 0.09 * run), hands: [r, [l[0], l[1], -l[2]]], feet: [[a[0], a[1], 0.085], [b[0], b[1], -0.085]], toe: [a[2], b[2]] };
      this.rate = 26;
    }
    p.look ??= extra.look ?? 0;
    return p;
  }
}

/** Which of the wishes that cannot be mixed are there. */
const signature = (p: Pose) => [p.bend, p.bar, p.palm, p.tips].map((q) => (q ? `${q[0] ? 1 : 0}${q[1] ? 1 : 0}` : '')).join('.') + (p.seat ? 's' : '');

/** A pose with every number in it, for mixing. */
function full(p: Pose): Pose {
  const v = (a: V3 = ZERO): V3 => [a[0], a[1], a[2]], two = (a: [number, number] = [0, 0]): [number, number] => [a[0], a[1]];
  return { hip: v(p.hip), lean: p.lean, twist: p.twist ?? 0, look: p.look ?? 0, face: p.face ?? 0, tilt: p.tilt ?? 0, hands: [v(p.hands[0]), v(p.hands[1])], feet: [v(p.feet[0]), v(p.feet[1])], toe: two(p.toe), hips: v(p.hips), spine: v(p.spine), chest: v(p.chest), shrug: [two(p.shrug?.[0]), two(p.shrug?.[1])], elbow: two(p.elbow), knee: two(p.knee), out: two(p.out), edge: two(p.edge), bend: [null, null], bar: [null, null], palm: [null, null], tips: [null, null], grip: p.grip, point: p.point, seat: p.seat };
}
/** Bring `n` nearer to `p` by the share k, without making anything new. */
function ease(n: Pose, p: Pose, k: number) {
  const one = (a: number, b = 0) => a + (b - a) * k, v = (a: V3 | [number, number], b: V3 | [number, number] | undefined) => { for (let i = 0; i < a.length; i++) a[i] = one(a[i], b?.[i]); };
  v(n.hip, p.hip); n.lean = one(n.lean, p.lean); n.twist = one(n.twist!, p.twist); n.look = one(n.look!, p.look); n.face = one(n.face!, p.face); n.tilt = one(n.tilt!, p.tilt);
  for (const i of [0, 1] as const) { v(n.hands[i], p.hands[i]); v(n.feet[i], p.feet[i]); v(n.shrug![i], p.shrug?.[i]); }
  v(n.toe!, p.toe); v(n.hips!, p.hips); v(n.spine!, p.spine); v(n.chest!, p.chest); v(n.elbow!, p.elbow); v(n.knee!, p.knee); v(n.out!, p.out); v(n.edge!, p.edge);
  // These are directions: the new one counts at once, and the body fades over when they come and go.
  for (const i of [0, 1] as const) { n.bend![i] = p.bend?.[i] ?? null; n.bar![i] = p.bar?.[i] ?? null; n.palm![i] = p.palm?.[i] ?? null; n.tips![i] = p.tips?.[i] ?? null; }
  n.grip = p.grip; n.point = p.point; n.seat = p.seat;
}
void B; void J; void PARTS; void grab; void head; void nudge; void reach; void read; void step; void wish; void cos;
export type { Reach, Step };
