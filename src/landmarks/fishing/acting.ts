import * as THREE from 'three';
import type { Motion } from '../../anim/clips';
import { B, Body } from '../../anim/rig';
import { reach, type Reach } from '../../anim/solve';
import type { Avatar } from '../../game/avatar';
import { SHOW, TOSS, type Angler } from './angler';
import { AT, blend, Flow, hands, row, Soles, stance, type Keys, type Row } from './keys';
import * as M from './moves';
import type { RodModel } from './tackle';
import { Supple } from '../courts/supple';

/** The angler as one sees them. Every frame it picks a move for what happens in the rules, mixes and bends it, carries the body over from the one before, keeps the feet
 *  on the ground, and puts the rod into the hands. Everything is in the frame of the figure: +x ahead, +y up, +z to its right. */

const { sin, cos, exp, min, max, abs, atan2, hypot, PI } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), smooth = (t: number) => { const k = clamp(t); return k * k * (3 - 2 * k); };
/** Seconds from the moment the button is let go until the line leaves the rod. */
export const LEAVES = 0.22;

/** For a view through the eyes: one's own body without the head, or nothing of it when one looks back over the shoulder, into an empty collar. `turned` is the angle between the view and the body. */
export const inside = (turned: number): 'own' | 'all' => (Math.cos(turned) < 0.2 ? 'all' : 'own');

const HEAD = new THREE.Quaternion();
/** Where the eyes of a posed body are, in the figure's own frame. */
export function eyes(b: Body, out: THREE.Vector3) { const e = B.head; HEAD.set(b.w[e * 4], b.w[e * 4 + 1], b.w[e * 4 + 2], b.w[e * 4 + 3]); out.set(0.09, 0.09, 0).applyQuaternion(HEAD); out.x += b.p[e * 3]; out.y += b.p[e * 3 + 1]; out.z += b.p[e * 3 + 2]; return out; }

/** What the actor has to know besides the rules. */
export interface Now {
  a: Angler;
  /** The stick, -1 left to 1 right. */
  lean: number;
  first: boolean;
  /** Not down on the bucket yet. */
  standing: boolean;
  /** Aboard a boat: its turn, so that the feet go along with it. */
  boat: number | null;
  /** Ground above that at the feet, for sloping shores. */
  rise?: (x: number, z: number) => number;
  /** The catch hangs in one hand, or it is one that nobody lifts. How heavy it is. */
  one: boolean; met: boolean; lb: number;
  /** Seconds since one sat down, or -1. */
  seat: number;
  /** Seconds since one went down on a knee to put the fish back, or -1. */
  release: number;
  /** A catch is measured, not admired. */
  brisk: boolean;
  /** Where the eyes go: ahead, up, right, from between the feet. */
  look: readonly [number, number, number] | null;
}

export class Actor {
  /** Angle of the handle of the reel. */
  crank = 0;
  /** 1 while the rod lies on the ground. */
  laid = 0;
  /** How fast the handle turns, 0 to 1: for the sound. */
  winding = 0;
  /** What lies across both hands. */
  readonly both = new THREE.Vector3();
  /** The palm of the left hand, and the eyes. */
  readonly left = new THREE.Vector3(); readonly eye = new THREE.Vector3();
  readonly soles = new Soles();
  /** The move, for tests. */
  id = '';
  /** Extra lift of the rod after a tug, falling off by itself. */
  flick = 0;

  private body = new Body(); private want = row(); private r2 = row(); private flow = new Flow();
  private t = 0; private clock = Math.random() * 9; private pumped = 0.3; private lean = 0; private running = 0; private bowing = 0; private gone = 0; private tapped = 9; private inside = 0;
  private sign: { K: Keys; t: number } | null = null;
  /** No cast like the one before: how far the rod goes back to the side, -1 over the head to 1 low. */
  private side = 0;
  /** Small things while the bobber does nothing: the weight on the other leg, a look around, a look down into the water, the shoulders, a little slack out of the line. */
  private bit = 0; private bt = 9; private due = 4 + 4 * Math.random(); private much = 0;
  private bits(r: Row, dt: number, free: boolean) {
    this.bt += dt;
    if (free && this.bt > this.due) { this.bit = (this.bit + 1 + Math.floor(Math.random() * 4)) % 5; this.bt = 0; this.due = 6 + 7 * Math.random(); }
    const long = [4.2, 3.4, 2.8, 2.2, 2][this.bit], u = this.bt / long, on = free && u < 1 ? smooth(this.bt / 0.6) * smooth((long - this.bt) / 0.7) : 0;
    this.much += (on - this.much) * (1 - exp(-(free ? 14 : 22) * dt)); const k = this.much;
    if (k < 0.004) return;
    switch (this.bit) {
      case 0: r[AT.hip + 2] -= 0.045 * k; r[AT.hs] -= 0.05 * k; r[AT.cs] += 0.045 * k; r[AT.hip + 1] -= 0.006 * k; break;
      case 1: { const l = sin(min(1, u) * Math.PI * 2) * k; r[AT.left] += 0.85 * l; r[AT.cy] += 0.12 * l; r[AT.up] += 0.1 * k; break; }
      case 2: r[AT.hl] += 0.07 * k; r[AT.cl] += 0.15 * k; r[AT.up] -= 0.22 * k; r[AT.hip] -= 0.02 * k; break;
      case 3: r[AT.cl] -= 0.1 * k; r[AT.cs] += 0.07 * sin(u * Math.PI * 4) * k; r[AT.up] += 0.12 * k; break;
      default: { const p = max(0, sin(u * Math.PI * 4 - 0.6)) * k; tip(r, 0.2 * p); r[AT.R + 1] += 0.035 * p; r[AT.L + 1] += 0.02 * p; }
    }
  }
  private lay = { x: 0, y: 0, z: 0, q: new THREE.Quaternion() }; private inv = new THREE.Matrix4(); private p = new THREE.Vector3(); private q = new THREE.Quaternion(); private p2 = new THREE.Vector3(); private q2 = new THREE.Quaternion();
  private motion: Motion & { grips: [number, number] };

  constructor() {
    const b = this.body;
    this.motion = { length: 1, loop: false, grips: [0.9, 0.8], sample(_t, o) { o.hips.set(b.hips); o.q.set(b.q); } };
  }

  /** The rod is taken out: no past. */
  reset() { this.flow.reset(); this.soles.reset(); this.id = ''; this.t = this.flick = this.crank = this.laid = this.lean = this.running = this.bowing = this.winding = this.gone = 0; this.pumped = 0.3; this.sign = null; this.tapped = 9; }
  /** `yes` or `no`: shown while nothing else goes on. */
  say(w: 'yes' | 'no') { this.sign = { K: w === 'yes' ? M.yes : M.no, t: 0 }; }
  /** The line gets a tug, or the jig a tap. */
  tug(k = 1) { this.flick = max(this.flick, k); this.tapped = 0; }

  /** Which move it is now. */
  private name(s: Now): string {
    const { a } = s, over = !!a.hole;
    if (s.standing) return 'hold';
    switch (a.phase) {
      case 'load': return 'load';
      case 'fly': return 'cast';
      case 'round': return 'eight';
      case 'fight': return over ? 'seated' : a.t < 0.45 ? 'strike' : 'fight';
      case 'land':
        if (s.met) return 'hold';
        if (over) return a.remains < TOSS ? (s.one && !s.brisk ? 'dropin' : 'slip') : s.brisk ? 'lap' : s.one && a.t < 0.45 ? 'reachin' : s.one ? 'bring' : 'lap';
        if (s.release >= 0) return 'letgo';
        if (a.remains < TOSS) return s.one && !s.brisk ? 'drop' : 'heave';
        return s.brisk ? 'show' : s.one ? 'one' : a.t < 0.95 ? 'kneel' : 'lift';
      case 'jig': return 'jig';
      default:
        if (this.laid > 0.5) return 'pickup';
        if (over) return 'jig';
        if (this.sign && a.phase !== 'wait' && a.phase !== 'swim') return 'sign';
        return s.seat >= 0 ? 'sit' : 'hold';
    }
  }

  /** The key poses for it. Gives how fast the body goes over to a new move. */
  private pose(id: string, s: Now, dt: number, r: Row): number {
    const { a } = s, t = this.t;
    switch (id) {
      case 'load': { const back = -0.5 + 0.28 * a.power; M.cast.at(back + (-1.1 - back) * (1 - smooth(a.t / 0.3)), r); return 16; }
      case 'cast': M.cast.at(a.t - LEAVES, r); return 22;
      case 'strike': M.strike.at(a.t, r); return 24;
      case 'fight': this.fight(s, dt, r); return 12;
      case 'seated': M.seated.at(0, r); this.pull(r, a, 0.5); return 14;
      case 'sit': M.sit.at(s.seat, r); return 13;
      case 'jig': M.jig.at(this.tapped, r); return this.id === 'jig' && t < 0.02 ? 7 : 13;
      case 'sign': { const g = this.sign!; g.t += dt; g.K.at(g.t, r); if (g.t > g.K.to) this.sign = null; return 13; }
      case 'letgo': M.letgo.at(-1.05 + s.release, r); return 12;
      case 'lift': M.lift.at(a.t - 0.95, r); return 13;
      default: M.MOVES[id].at(t, r); return id === 'heave' || id === 'drop' ? 16 : id === 'show' ? 12 : 13;
    }
  }

  /** Something is on: up without winding and down with it for whatever is heavy, a turn of the hand for the rest; out with the arms when it runs, down with both hands when it jumps. */
  private fight(s: Now, dt: number, r: Row) {
    const { a } = s, f = a.fish!, heavy = smooth((f.power - 0.6) / 0.4), v = f.move.name, T = min(1.15, a.tension), go = (now: number, to: number, up: number, down: number) => now + (to - now) * (1 - exp(-(to > now ? up : down) * dt));
    if (a.reeling) this.pumped = (this.pumped + dt * (1.05 - 0.2 * T)) % 2.4; else if (this.pumped > 1.35) this.pumped = min(2.4, this.pumped + dt) % 2.4; else this.pumped += (0.42 - this.pumped) * (1 - exp(-3 * dt));
    this.running = go(this.running, v === 'run' || v === 'burst' ? 0.45 + 0.55 * heavy : 0, 6, 3.2);
    this.bowing = go(this.bowing, v === 'jump' ? 0.5 + 0.5 * heavy : 0, 13, 5);
    M.small.at(0, r); M.pump.at(this.pumped, this.r2); blend(r, r, this.r2, heavy);
    if (this.running > 0.01) { M.run.at(0, this.r2); blend(r, r, this.r2, this.running * (a.reeling ? 0.7 : 1)); }
    if (this.bowing > 0.01) { M.bow.at(0, this.r2); blend(r, r, this.r2, this.bowing); }
    this.pull(r, a, 1 - 0.5 * heavy);
  }
  /** The rod comes up with the pull on the line, and one leans back into it. */
  private pull(r: Row, a: Angler, k: number) { const T = min(1.15, a.tension) - 0.4; tip(r, 0.22 * T * k); r[AT.cl] -= 0.1 * T * k; r[AT.hip] -= 0.03 * T * k; }

  /** One frame. The figure stands at x, y, z in the world and faces `yaw` (0 north). */
  step(dt: number, s: Now, A: Avatar, rod: RodModel, x: number, y: number, z: number, yaw: number) {
    const { a } = s, r = this.want, id = this.name(s), other = id !== this.id;
    if (other && id === 'load') { const w = Math.random() * 2 - 1; this.side = abs(w - this.side) < 0.5 ? clamp(w + (w > 0 ? -1 : 1), -1, 1) : w; }
    this.t = other ? 0 : this.t + dt; this.id = id; this.clock += dt; this.tapped += dt;
    if (id !== 'sign' && a.phase !== 'ready' && a.phase !== 'back') this.sign = null;
    const soft = this.pose(id, s, dt, r), calm = id === 'hold' || id === 'sit' || id === 'jig' || id === 'eight';
    if (other) this.flow.soft = soft;

    // Whatever comes on top of the keys. The rod follows a lure down on its way home, and goes to the side with the stick.
    if (a.phase === 'swim') { const k = smooth((9 - a.dist) / 7); tip(r, -0.2 - 0.34 * k); r[AT.hl] += 0.05 * k; r[AT.cl] += 0.08 * k; }
    if (this.flick > 0) { tip(r, 0.42 * this.flick); r[AT.R + 1] += 0.05 * this.flick; this.flick = max(0, this.flick - dt / 0.26); }
    this.lean += (s.lean - this.lean) * (1 - exp(-(id === 'eight' ? 16 : 7) * dt));
    const lean = this.lean * (id === 'fight' || id === 'strike' ? (s.first ? (this.lean < 0 ? 0.3 : 0.7) : 1) : id === 'eight' ? 1.35 : id === 'hold' || id === 'sit' ? 0.55 : id === 'seated' ? 0.7 : 0);
    if (abs(lean) > 0.01) over(r, lean, id === 'sit' || id === 'seated' ? 0.4 : 1);
    this.inside += ((s.first && !a.hole ? 1 : 0) - this.inside) * (1 - exp(-10 * dt));
    if (this.inside > 0.01 && r[AT.a] > 0.5 && id !== 'eight') { swing(r, (id === 'fight' ? 0.24 : 0.13) * this.inside); r[AT.R + 1] -= 0.05 * this.inside; r[AT.R + 2] += 0.05 * this.inside; tip(r, 0.06 * this.inside); } // the rod comes in from the lower right and leaves the middle free
    const w = sin(this.clock * 1.6), sway = sin(this.clock * 0.47);
    r[AT.cl] -= 0.011 * w; r[AT.R + 1] += 0.004 * w; r[AT.L + 1] += 0.004 * w;
    if (calm) { r[AT.hip + 2] += 0.011 * sway; r[AT.hs] += 0.012 * sway; r[AT.cs] -= 0.008 * sway; }
    if (s.look) { const k = id === 'hold' || id === 'fight' || id === 'strike' || id === 'eight' || id === 'cast' || id === 'load' ? 0.85 : id === 'sit' ? 0.6 : 0; if (k) { const [u, v, n] = s.look, h = r[AT.hip + 1] + 0.7, yw = clamp(atan2(-n, u), -1, 1), up = clamp(atan2(v - h, hypot(u, n)), -0.9, 0.5); r[AT.left] += (yw - r[AT.left]) * k; r[AT.up] += (up - r[AT.up]) * k; } }

    if (id === 'load' || id === 'cast') { const k = this.side * (id === 'load' ? smooth(a.t / 0.35) : 1 - smooth((a.t - 0.02) / (LEAVES + 0.12))); r[AT.cy] -= 0.2 * k; r[AT.cs] += 0.13 * k; r[AT.R + 1] -= 0.15 * k; r[AT.R + 2] += 0.1 * k; r[AT.tool + 2] += 0.45 * k; }
    this.bits(r, dt, id === 'hold' && !s.first && !s.standing && !a.reeling && !a.biting && this.flick <= 0 && (a.phase === 'wait' || a.phase === 'ready'));
    if (s.boat !== null) { r[AT.rf + 1] += 0.06; r[AT.lf + 1] -= 0.06; r[AT.rf + 2] -= 0.12; r[AT.lf + 2] += 0.12; r[AT.hip + 1] -= 0.025; } // wide, and soft in the knees
    const now = this.r2; now.set(this.flow.toward(r, dt, other));
    // A boat takes the feet along, so there they are counted from its deck.
    this.soles.time = a.phase === 'fight' ? 0.22 : 0.26;
    if (s.boat === null) this.soles.hold(now, x, z, yaw, dt, s.rise); else this.soles.hold(now, 0, 0, yaw - s.boat, dt);
    const b = this.body;
    hands(stance(b, now), now); this.supple.settle(b, dt); // a rod that goes over the top must not flip the wrist that holds it
    this.wind(dt, a, id);
    const g = this.motion.grips, on = this.laid < 0.5 && hypot(now[AT.tool], now[AT.tool + 1], now[AT.tool + 2]) > 0.3;
    if (on) arms(b, now, rod, this.crank);
    g[0] = clamp(now[AT.gR]); g[1] = clamp(now[AT.gL] + (0.86 - now[AT.gL]) * clamp(max(now[AT.a], now[AT.b])));
    A.update(dt, 'ride', 0, { motion: { motion: this.motion, t: 0 } });
    this.carry(dt, A, now, rod, id, x, y, z, yaw);
  }

  private readonly supple = new Supple(1.2);
  /** The handle turns while line comes in; with something heavy only while the rod goes down. */
  private wind(dt: number, a: Angler, id: string) {
    const down = id !== 'fight' || a.fish!.power < 0.8 || this.pumped > 1.3, to = a.phase === 'back' ? 1 : a.reeling && down ? clamp(1.15 - a.tension * (id === 'fight' ? 0.7 : 1), 0.3, 1) : 0;
    this.winding += (to - this.winding) * (1 - exp(-18 * dt));
    this.crank -= this.winding * 13.5 * dt;
  }

  /** The rod in the hand, or where it was laid down. And the places other things hang on. */
  private carry(dt: number, A: Avatar, r: Row, rod: RodModel, id: string, x: number, y: number, z: number, yaw: number) {
    const b = A.body, { p, q, lay } = this, m = rod.mesh, h = B.handL, H = this.q2;
    M.inHand(b, r, p, q, AT.tool);
    rod.turn.z = this.crank;
    const down = id === 'lift' || id === 'show' || id === 'heave' || id === 'letgo' || id === 'lap' || id === 'slip' || (id === 'kneel' && this.t > M.LAID) || (id === 'pickup' && this.t < M.TAKEN), was = this.laid;
    if (down && !was) { this.laid = 1; this.gone = id === 'kneel' ? 1 : 0; // where the hand leaves it, or beside the feet
      const c = cos(yaw + PI / 2), n = sin(yaw + PI / 2), u = id === 'kneel' ? p.x : 0.12, v = id === 'kneel' ? p.z : 0.44, a = yaw + PI / 2 - 0.1;
      lay.x = x + u * c + v * n; lay.z = z - u * n + v * c; lay.y = y + 0.06; lay.q.setFromAxisAngle(this.p2.set(0, 1, 0), a).multiply(this.q2.setFromAxisAngle(this.p2.set(1, 0, 0), -1.35)); }
    if (!down) this.laid = 0;
    if (!down && was && id !== 'pickup') this.gone = 0;
    // On its way between hand and ground.
    this.gone += ((down ? 1 : 0) - this.gone) * (1 - exp(-(down ? 11 : 13) * dt));
    if (this.gone > 0.02 && !(id === 'pickup' && !down && this.gone < 0.1)) {
      this.inv.copy(A.root.matrixWorld).invert(); const k = smooth(this.gone);
      p.lerp(this.p2.set(lay.x, lay.y, lay.z).applyMatrix4(this.inv), k); q.slerp(H.copy(A.root.quaternion).invert().multiply(lay.q), k);
    }
    m.position.copy(p); m.quaternion.copy(q);
    // Left palm, both hands, eyes.
    H.set(b.w[h * 4], b.w[h * 4 + 1], b.w[h * 4 + 2], b.w[h * 4 + 3]);
    this.left.set(0.004, -0.075, 0.03).applyQuaternion(H); this.left.x += b.p[h * 3]; this.left.y += b.p[h * 3 + 1]; this.left.z += b.p[h * 3 + 2];
    this.both.set(r[AT.ball], r[AT.ball + 1], r[AT.ball + 2]);
    eyes(b, this.eye);
  }
}

/** Raise the tip of the rod by an angle. */
function tip(r: Row, a: number) { const x = r[AT.tool], y = r[AT.tool + 1], z = r[AT.tool + 2], l = hypot(x, z), e = clamp(atan2(y, x < 0 ? -l : l) + a, -0.9, 3), k = l > 1e-4 ? abs(cos(e)) / l : 0, n = hypot(x, y, z); if (n < 0.3) return; r[AT.tool] = cos(e) * (l > 1e-4 ? abs(x) / l : 1); r[AT.tool + 1] = sin(e); r[AT.tool + 2] = z * k; }
/** Swing it to the right. */
function swing(r: Row, a: number) { const x = r[AT.tool], z = r[AT.tool + 2], c = cos(a), s = sin(a); r[AT.tool] = x * c - z * s; r[AT.tool + 2] = x * s + z * c; }
/** Rod and trunk go over to one side, -1 left to 1 right, and the weight to the other. */
function over(r: Row, k: number, body: number) {
  tip(r, -0.2 * abs(k)); swing(r, 0.66 * k);
  r[AT.cy] -= 0.24 * k * body; r[AT.hy] -= 0.1 * k * body; r[AT.cs] += 0.13 * k * body; r[AT.hs] += 0.05 * k * body; r[AT.hip + 2] -= 0.035 * k * body;
  r[AT.R + 2] += (k > 0 ? 0.12 : 0.15) * k; r[AT.R] -= 0.04 * abs(k); r[AT.R + 1] -= 0.02 * abs(k);
}

const P = new THREE.Vector3(), Q = new THREE.Quaternion(), K = new THREE.Vector3(), Z = new THREE.Vector3(), E = new Float64Array(3), LEFT: Reach = { at: [0, 0, 0] };
/** The left hand takes the handle of the reel (`a` of the row) or the butt (`b`). The right one has to be solved before. `crank` is the angle of the handle. */
export function arms(b: Body, r: Row, rod: RodModel, crank: number) {
  const a = r[AT.a], u = r[AT.b];
  if (a < 0.01 && u < 0.01) return;
  M.inHand(b, r, P, Q, AT.tool);
  E[0] = r[AT.eL]; E[1] = r[AT.eL + 1]; E[2] = r[AT.eL + 2];
  const take = (x: number, y: number, z: number, along: 'x' | 'z', k: number, grip: number) => {
    K.set(x, y, z).applyQuaternion(Q).add(P); Z.set(along === 'x' ? 1 : 0, 0, along === 'z' ? 1 : 0).applyQuaternion(Q);
    LEFT.at = [K.x, K.y, K.z]; LEFT.bar = [Z.x, Z.y, Z.z]; LEFT.bend = E; LEFT.grip = grip; LEFT.k = Math.min(1, k);
    reach(b, 1, LEFT);
  };
  if (u > 0.01) take(-Math.min(0.19, rod.butt - 0.05), 0, 0, 'x', u, 0.9);
  if (a > 0.01) take(rod.axle[0] + Math.cos(crank) * rod.crank, rod.axle[1] + Math.sin(crank) * rod.crank, -0.05, 'z', a, 0.8);
  b.solve();
}
void SHOW;
