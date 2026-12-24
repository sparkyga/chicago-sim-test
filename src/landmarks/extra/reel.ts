import type * as THREE from 'three';
import type { Look } from '../../core/save';
import { africa, Star } from './lion';
import { type Actor, carpenter, extra, officer, wrap } from './cast';
import { duck, hop, idle, plant, spin, swept, timber, whirl } from './moves';
import { type Keys, STEP } from './plan';
import { buildSet, crate, plank, pot, sandwich, type Set3 } from './set';

const { sin, cos, PI, min, max } = Math;
export const seg = (t: number, a: number, b: number) => min(1, max(0, (t - a) / (b - a)));
export const soft = (t: number, a: number, b: number) => { const k = seg(t, a, b); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Everybody and everything that can be in front of the camera. Made once for the lot and once for the cinema. */
export class Company {
  readonly set: Set3; readonly star: Actor; readonly joiner: Actor; readonly law: Actor;
  readonly plank: THREE.Object3D; readonly crate: THREE.Object3D; readonly pot: THREE.Object3D; readonly bread: THREE.Object3D; readonly africa: ReturnType<typeof africa>; readonly lion: Star;
  constructor(readonly root: THREE.Group, look: Look) {
    this.set = buildSet(); root.add(this.set.root);
    this.star = extra(root, look); this.joiner = carpenter(root); this.law = officer(root);
    this.plank = plank(); this.crate = crate(); this.pot = pot(); this.bread = sandwich(); root.add(this.plank, this.crate, this.pot); this.joiner.A.hand(0).add(this.bread);
    this.africa = africa(); root.add(this.africa.root); this.lion = new Star(root);
    this.clear();
  }
  /** An empty stage with whole houses. */
  clear() { const { joiner, law, star } = this; this.africa.root.visible = this.lion.herd.mesh.visible = false; for (const a of [star, joiner, law]) { a.y = 0; a.hatted = true; a.A.root.visible = false; a.A.root.rotation.set(0, 0, 0); } this.plank.visible = this.crate.visible = this.pot.visible = this.bread.visible = false; this.set.hinge.rotation.z = 0; this.set.props.visible = true; }
  dispose() { this.set.dispose(); this.africa.dispose(); this.lion.dispose(); for (const a of [this.star, this.joiner, this.law]) a.dispose(); for (const o of [this.plank, this.crate, this.pot, this.bread]) { o.removeFromParent(); (o as THREE.Mesh).geometry.dispose(); } }
}

/** What happened, and when: for the noises, for the scissors and for whoever sits in the seats. */
export type Happening = [second: number, what: string, n?: number];
export interface Lens { x: number; y: number; z: number; to: [number, number, number]; fov: number }

/** One scene. It goes on in steps of a sixtieth of a second and depends on nothing but the keys, so that a list of keys is the whole film. `pose` brings everybody
 *  into their places for the moment it has got to, and may be left out. */
export abstract class Reel {
  t = 0; readonly log: Happening[] = [];
  abstract readonly id: string; abstract readonly length: number;
  protected note(what: string, n?: number) { this.log.push([this.t, what, n]); }
  step(k: Keys) { this.t += STEP; this.go(k); }
  /** Is this the step in which second `s` comes? */
  protected due(s: number, t = this.t) { return t >= s && t - STEP < s; }
  protected abstract go(k: Keys): void;
  abstract pose(c: Company, dt: number): void;
  /** Where the camera stands on its tripod. */
  abstract lens(): Lens;
  get over() { return this.t >= this.length; }
}

type Fall = 'spin' | 'plant' | 'swept' | 'timber';
const FALLS = { spin, plant, swept, timber } as const;
/** Somebody who ducks, jumps, is hit and gets up again. */
export class Target {
  low = 0; hop = -1; fall: { how: Fall; t: number } | null = null; hits = 0;
  private held = 0; private was = false; private spent = false;
  step(k: Keys) {
    if (this.fall && this.fall.how !== 'timber') { this.fall.t += STEP; if (this.fall.t >= FALLS[this.fall.how]().length) this.fall = null; } else if (this.fall) this.fall.t += STEP;
    if (this.hop >= 0 && (this.hop += STEP) > 0.9) this.hop = -1;
    const free = !this.fall && this.hop < 0;
    if (free && k.jump && !this.was && this.low < 0.4) this.hop = 0;
    this.was = k.jump;
    // Nobody can stay down there for the whole picture: after a while the knees come up by themselves.
    this.held = k.duck && free ? this.held + STEP : 0; if (!k.duck) this.spent = false; if (this.held > 2.6) this.spent = true;
    const down = k.duck && free && !this.spent; this.low = max(0, min(1, this.low + (down ? STEP / 0.15 : -STEP / 0.24)));
  }
  /** Something comes along at head height, or at the knees. True if it meets somebody. */
  meets(knees: boolean) { return !this.fall && (knees ? !(this.hop > 0.12 && this.hop < 0.62) : this.low < 0.5); }
  hit(how: Fall) { this.fall = { how, t: 0 }; this.hits++; this.low = 0; this.hop = -1; }
  /** The figure, at its mark, looking `yaw`. */
  pose(a: Actor, dt: number, yaw: number, t: number, look: { x: number; y?: number; z: number } | null) {
    a.yaw = yaw; a.A.root.visible = true;
    const f = this.fall;
    if (f) { a.mind(null); if (f.how === 'spin') a.yaw = yaw - whirl(f.t) * PI * 4; const m = FALLS[f.how](); a.play(dt, m, min(f.t, m.length), 0.03); this.hat(a, f.how, f.t, yaw); a.A.figure.shut = f.t > 0.5 && (f.how === 'plant' ? f.t < 1.6 : f.how === 'swept' ? f.t < 2.2 : f.how === 'timber'); a.A.figure.masks(); return; }
    a.hatted = true; a.A.figure.shut = false; a.A.figure.masks(); a.mind(this.low > 0.05 || this.hop >= 0 ? null : look);
    if (this.hop >= 0) a.play(dt, hop(), this.hop, 0.05); else if (this.low > 0) a.play(dt, duck(), this.low ** 0.8, 0.06); else a.play(dt, idle(), t % idle().length, 0.16);
  }
  /** A hat has a will of its own. In the frame of the figure: x ahead, y up, z to its right. */
  private hat(a: Actor, how: Fall, t: number, yaw: number) {
    const c = cos(yaw), s = sin(yaw), h = a.hat, put = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => { a.hatted = false; h.position.set(a.x + x * c - z * s, a.y + y, a.z + x * s + z * c); h.rotation.set(rx, -yaw + ry, rz, 'YXZ'); h.scale.setScalar(1); }, HEAD = 1.5;
    if (how === 'spin') { // straight up, turning, and back on the head as if nothing had been
      const u = t / 1.46; if (u >= 1) { a.hatted = true; return; }
      put(0, mix(HEAD, 1.5, u) + 4 * 0.95 * u * (1 - u), 0, sin(t * 9) * 0.3 * (1 - u), t * 17, sin(t * 7) * 0.4 * (1 - u));
    } else if (how === 'plant') { // comes to rest on the seat of the trousers, slides down when that goes up, and is there when the hand is
      if (t < 1.16) { const u = seg(t, 0.03, 1.16); put(mix(0.05, 0.92, u), mix(HEAD, 0.16, u) + 4 * 0.75 * u * (1 - u), 0, 0, t * 11, sin(t * 8) * 0.5 * (1 - u)); }
      else if (t < 1.98) put(0.92, 0.16, 0, 0, 1.16 * 11, 0);
      else if (t < 2.42) { const u = seg(t, 1.98, 2.42); put(mix(0.92, 0.42, u), mix(0.16, -0.16, u) + 4 * 0.42 * u * (1 - u), mix(0, 0.26, u), 0, 1.16 * 11, u * 0.5 * (1 - u)); }
      else if (t < 2.56) put(0.42, -0.16, 0.26, 0, 1.16 * 11, 0); else this.inHand(a, t, 3.12);
    } else if (how === 'swept') { // onto the foot that is still up
      const foot = a.A.part('footL'); if (t < 1.02) { const u = seg(t, 0.03, 1.02); put(mix(0, 0.22, u), mix(HEAD, 0.98, u) + 4 * 0.85 * u * (1 - u), mix(0, -0.16, u), 0, t * 9, sin(t * 9) * 0.6 * (1 - u)); } else if (t < 2.72) { if (h.parent !== foot) { a.hatted = false; foot.add(h); } h.position.set(0.04, 0.03, 0); h.rotation.set(0, 0, PI); h.scale.setScalar(1); h.position.y = 0.06; } else this.inHand(a, t, 3.04);
    } else { const u = seg(t, 0.75, 1.75); if (t < 0.75) { a.hatted = true; return; } put(mix(-0.05, -1.12, u), mix(HEAD, 0.17, u) + 4 * 0.5 * u * (1 - u), 0, 0, u * 7, sin(u * 9) * 0.5 * (1 - u)); } // onto the belly
  }
  private inHand(a: Actor, t: number, until: number) { const h = a.hat; if (t >= until) { a.hatted = true; return; } const p = a.A.hand(0); if (h.parent !== p) { a.hatted = false; p.add(h); } h.position.set(0.02, -0.12, -0.12); h.rotation.set(0.2, 0, 1.4); h.scale.setScalar(1); }
}
export { wrap };
