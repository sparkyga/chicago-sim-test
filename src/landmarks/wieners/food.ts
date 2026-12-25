import * as THREE from 'three';
import { Burden } from '../../anim/burden';
import { audio } from '../../core/audio';
import { M, PROP } from '../../game/art';
import { ANKLE, type Pose } from '../../game/avatar';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { dice, ease, rod } from '../shows/kit';

export type Dish = 'everything' | 'mustard' | 'plain' | 'fries' | 'lemonade';
export const NAMES: Record<Dish, string> = { everything: 'char dog', mustard: 'char dog', plain: 'char dog', fries: 'cheese fries', lemonade: 'lemonade' };
const TAU = 6.28319;

/** Hot dog along x, 24 cm long. Built from the far end to the near one in three parts, so a bite leaves out the last. */
function dog(S: Shape, top: Dish, mark: () => void) {
  const r = dice(11), BUN = 0xd59a50, CRUST = 0xc07f38;
  const X = [0.122, 0.042, -0.042, -0.122];
  for (let i = 0; i < 3; i++) {
    const a = X[i], b = X[i + 1], first = i === 0, last = i === 2, n = 4, xs = Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n);
    // Rounds the outer ends off, leaves the bitten ones flat.
    const k = (x: number, len: number) => Math.sqrt(Math.max(0.05, 1 - Math.max(0, (Math.abs(x) - len * 0.72) / (len * 0.28)) ** 2));
    for (const s of [1, -1]) S.tube(xs.map((x) => [x * 0.9, -0.006, s * 0.0215]), xs.map((x) => [0.0195 * k(x, 0.122), 0.026 * k(x, 0.122)] as [number, number]), 10, s > 0 ? BUN : CRUST);
    S.tube(xs.map((x) => [x * 0.9, -0.024, 0]), xs.map((x) => [0.03 * k(x, 0.122), 0.012 * k(x, 0.122)] as [number, number]), 8, CRUST);
    // Poppy seeds.
    for (let q = 0; q < 20; q++) { const x = (a + (b - a) * r()) * 0.86, t = 0.5 + r() * 1.5, s = r() < 0.5 ? 1 : -1; S.box(x, -0.006 + Math.sin(t) * 0.0262 * k(x, 0.12), s * (0.0215 + Math.cos(t) * 0.0196), 0.0026, 0.0018, 0.0022, 0x2b2622); }
    // The sausage: longer than the bun, ends split over the fire.
    const m = (x: number) => 0.0142 * Math.sqrt(Math.max(0.15, 1 - Math.max(0, (Math.abs(x) - 0.112) / 0.03) ** 2));
    const sx = first ? [0.14, ...xs] : last ? [...xs, -0.14] : xs;
    S.tube(sx.map((x) => [x, 0.0125 + Math.abs(x) * 0.035, 0]), sx.map(m), 10, 0xa23c1f, M.GLOSS);
    for (let q = 0; q < 3; q++) { const x = a + ((b - a) * (q + 0.5)) / 3; S.box(x, 0.0268 + Math.abs(x) * 0.035, 0, 0.0055, 0.002, 0.016, 0x4a1c10); }
    if (first || last) for (const s of [1, -1]) S.box((first ? 1 : -1) * 0.133, 0.022, s * 0.007, 0.018, 0.004, 0.0035, 0x4a1c10);
    if (top !== 'plain') {
      const N = 9, zig = Array.from({ length: N }, (_, q) => { const x = a + ((b - a) * q) / (N - 1); return [x * 0.96, 0.029 + Math.abs(x) * 0.035, Math.sin(x * 190) * 0.0085]; });
      rod(S, zig, 0.0032, 0xf2c010, M.GLOSS, 5);
    }
    if (top === 'everything') {
      for (let q = 0; q < 9; q++) S.ball((a + (b - a) * r()) * 0.88, 0.016 + r() * 0.006, 0.0155 + r() * 0.005, 0.0062, 0.0045, 0.0055, 5, r() < 0.5 ? 0x2fb84f : 0x23a043, M.GLOSS);
      for (let q = 0; q < 9; q++) S.box((a + (b - a) * r()) * 0.88, 0.027 + r() * 0.004, (r() - 0.5) * 0.026, 0.0062, 0.0042, 0.0058, r() < 0.5 ? 0xfaf7ee : 0xefe9da);
      if (i !== 1) for (const o of [0.25, 0.75]) S.tube([[a + (b - a) * o, 0.014, -0.0215], [a + (b - a) * o, 0.03, -0.0235]], [[0.016, 0.0035], [0.0135, 0.003]], 9, 0xd13a2a, M.GLOSS);
      S.tube(xs.map((x) => [x * 0.84, 0.0225, -0.0165]), xs.map(() => [0.0075, 0.006] as [number, number]), 5, 0x7f9a35, M.GLOSS);
      if (i !== 1) S.tube([[(a + b) / 2 + 0.017, 0.034, 0.006], [(a + b) / 2, 0.0365, 0.0075], [(a + b) / 2 - 0.021, 0.034, 0.004]], [0.003, 0.0062, 0.0014], 7, 0x6fae3a, M.GLOSS);
      for (let q = 0; q < 8; q++) S.box((a + (b - a) * r()) * 0.85, 0.0335, (r() - 0.5) * 0.02, 0.0018, 0.0016, 0.0018, 0x5a5b3c);
    }
    mark();
  }
}

function fries(S: Shape, mark: () => void) {
  const r = dice(5), W = 0xf4efe4, R = 0xc9342a;
  // Paper boat with a checkered rim.
  const o = [[-0.085, 0.055], [0.085, 0.055], [0.085, -0.055], [-0.085, -0.055]], q = [[-0.066, 0.038], [0.066, 0.038], [0.066, -0.038], [-0.066, -0.038]];
  S.box(0, -0.034, 0, 0.13, 0.004, 0.075, W);
  o.forEach((a, i) => { const b = o[(i + 1) % 4], c = q[(i + 1) % 4], d = q[i]; for (let k = 0; k < 6; k++) { const f = k / 6, g = (k + 1) / 6, l = (p: number[], e: number[], t: number, y: number) => [p[0] + (e[0] - p[0]) * t, y, p[1] + (e[1] - p[1]) * t]; S.quad(l(d, c, f, -0.036), l(d, c, g, -0.036), l(a, b, g, 0.012), l(a, b, f, 0.012), k % 2 ? W : R, 0, true); } });
  mark();
  for (let i = 0; i < 3; i++) {
    const x = [0.045, 0, -0.045][i];
    for (let k = 0; k < 11; k++) { const a = r() * TAU, l = 0.03 + r() * 0.016, e = (r() - 0.4) * 0.03, y = -0.012 + r() * 0.03, c = [x + (r() - 0.5) * 0.045, y, (r() - 0.5) * 0.06]; S.beam([c[0] - Math.cos(a) * l, c[1] - e, c[2] - Math.sin(a) * l * 0.6], [c[0] + Math.cos(a) * l, c[1] + e, c[2] + Math.sin(a) * l * 0.6], 0.0085, r() < 0.4 ? 0xe2b04a : 0xefc565); }
    S.ball(x, 0.014, (r() - 0.5) * 0.02, 0.032, 0.011, 0.034, 9, 0xf5a81c, M.GLOSS);
    mark();
  }
}

function lemonade(S: Shape, mark: () => void) {
  // Paper cup with a lid; the band shows how much is left.
  S.tube([[0, -0.07, 0], [0, 0.055, 0]], [0.028, 0.04], 16, 0xfaf6ea); S.tube([[0, 0.055, 0], [0, 0.064, 0]], [0.0425, 0.0425], 16, 0xffffff);
  rod(S, [[0.006, 0.06, 0], [0.012, 0.13, 0], [0.034, 0.152, 0]], 0.0036, 0xd8342a, 0, 7);
  mark();
  for (let i = 0; i < 3; i++) { const y = -0.055 + i * 0.033, k = (v: number) => 0.0287 + ((v + 0.07) / 0.125) * 0.0122; S.tube([[0, y, 0], [0, y + 0.031, 0]], [k(y), k(y + 0.031)], 16, 0xf6d63c, 0, false); mark(); }
}

/** One dish as a mesh, with the number of indices to draw for 0 to 3 portions left. */
function serve(d: Dish) {
  const S = new Shape(), ends: number[] = [], mark = () => { ends.push(S.idx.n); };
  if (d === 'fries') fries(S, mark); else if (d === 'lemonade') lemonade(S, mark); else { ends.push(0); dog(S, d, mark); }
  const m = new THREE.Mesh(geometry(S.done()), PROP);
  m.castShadow = true;
  return { m, ends };
}

/** The thumb of the hand that holds a cup, or carries something on its palm. */
const UPRIGHT: [number, number, number] = [0.05, 1, -0.1], OPEN: [number, number, number] = [0.25, 0.12, 1];
const BITE = [1.1, 2.9, 4.7];
/** Seconds until everything has been eaten. */
export const EATEN = 6.2;

/** What the player carries away from the counter, in the hand or in front of the camera. */
export class Carry {
  dish: Dish | null = null;
  /** Seconds since the first bite was started, or null. */
  eating: number | null = null;
  private left = 3;
  private hand: ReturnType<typeof serve> | null = null;
  private free: ReturnType<typeof serve> | null = null;

  constructor(private g: Game, private home: [number, number], private reach: number) { g.each.push((dt) => this.update(dt)); }

  give(d: Dish) {
    this.clear();
    this.dish = d;
    this.hand = serve(d); this.free = serve(d);
    // A cup stands in the fist, everything else lies on the open hand.
    if (d === 'lemonade') { this.hand.m.position.set(0.01, -0.064, -0.034); this.hand.m.rotation.set(0, 0, -Math.PI / 2); } else { this.hand.m.position.set(0.01, -0.07, -0.05); this.hand.m.rotation.set(-Math.PI / 2, 0, 0); }
    this.g.avatar.hold(this.hand.m);
    this.g.stage.scene.add(this.free.m);
    this.set(3);
  }

  clear() {
    if (this.g.avatar.carrying === this.load) this.g.avatar.carrying = null;
    if (this.hand) { this.g.avatar.hold(null); this.hand.m.geometry.dispose(); }
    if (this.free) { this.free.m.removeFromParent(); this.free.m.geometry.dispose(); }
    this.hand = this.free = null;
    this.dish = null; this.eating = null;
  }

  private set(n: number) { this.left = n; for (const s of [this.hand, this.free]) if (s) { s.m.geometry.setDrawRange(0, s.ends[n]); } }

  /** Pose at the table while eating. */
  pose(t: number, h: number): Pose {
    const up = this.lift(t), y = h + 0.44 + 0.2 * up, x = 0.34 - 0.14 * up;
    return { hip: [0, h + 0.1, 0], lean: 0.1 + 0.08 * up, look: -0.12 + 0.05 * Math.sin(t * 13) * this.chew(t), twist: 0, hands: [[x - 0.02, y - 0.05, 0.045], [x - 0.02, y - 0.05, -0.045]], feet: [[0.36, ANKLE, 0.12], [0.3, ANKLE, -0.12]], toe: [0, 0], bend: [[-0.3, -1, 0.7], [-0.3, -1, -0.7]], palm: [[-0.15, 0.35, -1], [-0.15, 0.35, 1]], tips: [[0.55, 0.8, 0.1], [0.55, 0.8, -0.1]], grip: [0.5, 0.5] };
  }
  private lift(t: number) { let k = 0; for (const b of BITE) k = Math.max(k, ease(t, b - 0.55, b - 0.08) * (1 - ease(t, b + 0.25, b + 0.75))); return k; }
  private chew(t: number) { return BITE.some((b) => t > b + 0.2 && t < b + 1.5) ? 1 : 0; }

  /** Take the next step of the meal. Returns true once it is gone. */
  eat(dt: number) {
    const a = this.eating ?? 0, t = (this.eating = a + dt), P = this.g.player;
    BITE.forEach((b, i) => {
      if (a >= b || t < b) return;
      this.set(2 - i);
      if (this.dish === 'lemonade') { audio.hiss(900, 2.5, 0.05, 0.5, 0, 0.1, 'bandpass', 1500); return; }
      audio.hiss(2400, 0.9, 0.16, 0.07); audio.hiss(1500, 0.8, 0.12, 0.12, 0.05);
      const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
      this.g.fx.burst(P.x - s * 0.3, P.eyeY - 0.12, P.z - c * 0.3, 4, 0.35, { color: [0xd59a50, 0xf4efe4], size: 0.018, life: 0.5, up: 0.4, fall: 5, alpha: 0.95 });
    });
    return t > EATEN;
  }

  private readonly weight = new Burden();
  private readonly load = { hands: [[0.33, 1.1, 0.2], null] as [[number, number, number] | null, null], bar: [OPEN, null] as Pose['bar'], grip: [0.5, 0.27] as [number, number] };
  private at = new THREE.Vector3(); private eye = new THREE.Vector3(); private turn = new THREE.Euler(0, 0, 0, 'YXZ'); private q = new THREE.Quaternion(); private view = new THREE.Quaternion();
  private update(dt: number) {
    if (!this.dish || !this.free) return;
    const { g } = this, P = g.player, G = g.garage, m = this.free.m;
    if (Math.hypot(P.x - this.home[0], P.z - this.home[1]) > this.reach) { const n = NAMES[this.dish]; this.clear(); g.hud.say(n === 'lemonade' ? 'You finished the lemonade on the way' : n === 'cheese fries' ? 'You ate the fries on the way' : 'You ate the hot dog on the way'); return; }
    const eating = this.eating !== null, first = g.first && g.studio === null, busy = (G.riding && !G.walking) || P.swimming || (!!g.act && !eating) || !!g.emote;
    // Carried before the chest, through one's own eyes a little higher and farther out.
    const A = g.avatar, carried = !busy && !eating, cup = this.dish === 'lemonade';
    this.hand!.m.visible = carried;
    if (carried) { const l = this.load, h = l.hands[0]!; h[0] = first ? 0.53 : 0.33; h[1] = first ? 1.37 : 1.1; h[2] = first ? 0.25 : 0.2; if (!first) { const b = this.weight.update(dt, A.body, 0.1); h[0] += b[0]; h[1] += b[1]; h[2] += b[2]; } l.bar![0] = cup ? UPRIGHT : OPEN; l.grip![0] = cup ? 0.85 : 0.45; A.carrying = l; } else if (A.carrying === this.load) A.carrying = null;
    m.visible = eating;
    if (!m.visible) return;
    const up = this.lift(this.eating!);
    if (!first) {
      // Between the avatar's hands, pointing at the mouth.
      const R = g.avatar.root, near = (3 - this.left) * 0.026;
      this.at.set(0.36 - 0.14 * up - near, 0.45 + 0.46 + 0.2 * up + 0.03, 0).applyEuler(R.rotation).add(R.position);
      m.position.copy(this.at);
      this.turn.set(0, R.rotation.y, 0.12 * up, 'YXZ'); m.quaternion.setFromEuler(this.turn);
      return;
    }
    // In front of the camera, which will stand at the player's eyes this frame.
    this.turn.set(P.pitch, P.yaw, 0, 'YXZ'); this.view.setFromEuler(this.turn);
    this.at.set(0.06 - 0.06 * up, -0.2 + 0.1 * up, -0.4 + 0.12 * up);
    m.position.copy(this.at.applyQuaternion(this.view)).add(this.eye.set(P.x, P.eyeY, P.z));
    this.turn.set(cup ? 0.1 : 0.35, 1.57 - 0.5 * (1 - up), 0, 'YXZ'); // near end toward the mouth
    m.quaternion.copy(this.view).multiply(this.q.setFromEuler(this.turn));
  }
}
