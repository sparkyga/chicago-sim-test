import * as THREE from 'three';
import type { V3 } from '../../anim/rig';
import type { People } from '../../render/people';
import { AGAIN, BACK, Cards, type Leaf } from './deck';
import { Hand } from './hand';
import { type Goal, LAP, Leopold, PINCH, smooth, TIP, turned } from './leopold';
import { ends, ORDERS, word } from './orders';
import { POST, ROOM, slot, SPOT_, TABLES, TOP, W, H } from './plan';
import { all, answer, Script, type Task, until, wait } from './script';

/** The trick from the first word to the last, without the game around it: what Leopold, his napkin and 28 cards do. All places are in the frame of the house.
 *
 *  Nobody asks which card it is. Nothing in here depends on what the player looks at, points at or presses, and nothing is written down about it: see `orders.ts`. */

const { sin, cos, PI, min, max, random, hypot, floor } = Math, TAU = PI * 2, T = TABLES[0], N = 28, THICK = 0.0003, UP: V3 = [0, 1, 0], DOWN: V3 = [0, -1, 0];
/** Where the card stays on the wall. */
export const SPOT = new THREE.Vector3(SPOT_.x, SPOT_.y, SPOT_.z);

/** Where the camera is wanted: his face, the table from above, the player's palm, the wall, the card on it, the card in his hand, the ceiling. */
export type Shot = 'face' | 'table' | 'palm' | 'wall' | 'stuck' | 'held' | 'ceiling' | 'mine';
export type Noise = 'card' | 'riffle' | 'slide' | 'square' | 'slap' | 'burst' | 'leaf' | 'tap' | 'cloth' | 'peel' | 'ceiling' | 'hum' | 'step';
export interface Env {
  /** Says a line and gives the seconds it takes. */
  say(line: string): number;
  ask(line: string, options: string[]): Promise<number | null>;
  sound(what: Noise, loud?: number): void;
  /** The end: it was the player's card, this one. Or it was not. */
  over(mine: boolean, card: number): void;
  /** The player goes. */
  leave(): void;
  /** Two or three things about somebody whom he has never met. */
  palm(): string[];
}

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Mx = new THREE.Matrix4(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1), ONE = new THREE.Vector3(1, 1, 1);
/** A turn from where the right side of the face points, and its upper edge. */
const facing = (up: V3, out: V3, o = new THREE.Quaternion()) => { const y = new THREE.Vector3(...up).normalize(), z = new THREE.Vector3(...out); z.addScaledVector(y, -z.dot(y)).normalize(); return o.setFromRotationMatrix(Mx.makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
/** How high a card lies: its shadow needs room under it. */
const LOW = 0.0022;
/** In the air and on the wall, three metres away, they are drawn larger by so much. */
const BIG = 0.8;
/** On the table, to be read from the chair. */
const FLAT = facing([-1, 0, 0], UP);
/** In the heap they lie across. */
const LONG = facing([0, 0, -1], UP);
const gauss = () => (random() + random() + random() - 1.5) * 1.15;
const near = (x: number, z: number) => TABLES.find((t) => Math.abs(x - t.x) < t.r + 0.01 && Math.abs(z - t.z) < t.r + 0.01);
/** What a falling card would land on. */
export const under = (x: number, z: number, y: number) => (near(x, z) && y > TOP - 0.02 ? TOP : 0);

/** Down through the air: it slides to one side, tips over, slides to the other. */
export function* flutter(l: Leaf, v: THREE.Vector3, land: () => void): Task {
  const dir = random() * TAU, w = 4.2 + random() * 2.4, wide = 0.45 + random() * 0.5, sink = 0.5 + random() * 0.32, spin = gauss() * 1.6, up = facing([cos(dir * 3.1), 0, sin(dir * 3.1)], random() < 0.5 ? DOWN : UP), tilt = new THREE.Vector3(-sin(dir), 0, cos(dir)); let ph = random() * TAU, turn = 0, q0 = l.q.clone(), t = 0;
  for (;;) {
    const dt = yield; t += dt; ph += w * dt; turn += spin * dt; const k = min(1, t / 0.45), s = sin(ph), c = cos(ph);
    v.x *= Math.exp(-dt * 2.4); v.z *= Math.exp(-dt * 2.4); v.y += (-(sink + 0.55 * Math.abs(s)) - v.y) * (1 - Math.exp(-dt * 4));
    l.p.x = max(ROOM.x0 + 0.05, l.p.x + (v.x + cos(dir) * wide * c * k) * dt); l.p.z += (v.z + sin(dir) * wide * c * k) * dt; l.p.y += v.y * dt;
    Q.setFromAxisAngle(tilt, 0.95 * s).multiply(Q2.setFromAxisAngle(AY, turn)).multiply(up); l.q.copy(q0).slerp(Q, smooth(k)); l.curl = 1.6 * c; const g = under(l.p.x, l.p.z, l.p.y); l.under = g;
    if (l.p.y < g + 0.03) { // it lands on an edge, falls flat and slides a little
      const e = l.q.clone(), flat = Q2.setFromAxisAngle(AY, turn).multiply(up).clone(), y0 = l.p.y, sx = cos(dir) * wide * c * 0.6, sz = sin(dir) * wide * c * 0.6, y1 = g + 0.002 + random() * 0.003; land();
      for (let s1 = 0; s1 < 0.3;) { const d = yield; s1 += d; const q = min(1, s1 / 0.3), f = 1 - (1 - q) ** 2; l.q.copy(e).slerp(flat, f); l.p.y = max(y1, y0 + (y1 - y0) * f); const nx = l.p.x + sx * (1 - q) * d, nz = l.p.z + sz * (1 - q) * d; if (under(nx, nz, g + 0.03) === g) { l.p.x = max(ROOM.x0 + 0.05, nx); l.p.z = nz; } l.curl = 1.6 * c * (1 - f); }
      return;
    }
  }
}

export class Trick {
  readonly root = new THREE.Group();
  readonly leo: Leopold; readonly cards: Cards; readonly guest: Hand;
  /** idle: he wipes his hands. talk: he speaks or does something. count: he waits under his napkin. ask: is it yours. */
  state: 'idle' | 'talk' | 'count' | 'ask' = 'idle';
  shot: Shot = 'face'; /** Counts up when the camera has to jump and not to travel. */ cut = 0;
  /** Which of the nine orders lies on the table. */
  order = 0;
  readonly script = new Script(); private held = new Map<Leaf, { side: 0 | 1; m: THREE.Matrix4 }>(); private hung = new Map<Leaf, { m: THREE.Matrix4 }>();
  private t = 0; private calm = 0; private guestAt = 0; private go = false;
  private corners = [new THREE.Vector3(), new THREE.Vector3()]; private crown = new THREE.Vector3(); /** The point of the napkin on top of his head. */ private top0 = 112;
  /** Seconds he has waited. */
  get waited() { return this.state === 'count' ? this.calm : 0; }
  /** The one on the wall, or in his hand. */
  star: Leaf | null = null;

  constructor(people: People, map: THREE.Texture, readonly env: Env, skin: number, sleeve: number) {
    this.leo = new Leopold(people, POST.x, POST.z); this.cards = new Cards(64, map); this.guest = new Hand(0, skin, sleeve); this.guest.mesh.visible = false;
    this.root.add(this.leo.root, this.cards.mesh, this.cards.shade, this.guest.mesh); this.rest();
  }

  /** Back to the beginning: he stands behind his table and wipes his hands. */
  rest() {
    this.script.clear(); this.held.clear(); this.hung.clear(); for (const l of this.cards.all) l.on = false; this.star = null; this.go = false; this.guest.mesh.visible = false;
    const L = this.leo; L.put(POST.x, POST.z, -PI / 2); L.look = null; L.napkin.hide(); L.shut = L.brows = L.tip = 0; this.state = 'idle'; this.shot = 'face'; this.script.run(this.wipe());
  }
  /** He goes back behind his table and wipes his hands. `keep`: what lies on the floor stays there. */
  home(keep: boolean) {
    const L = this.leo; this.script.clear(); for (const [l] of this.held) l.on = false; for (const [l] of this.hung) l.on = false; this.held.clear(); this.hung.clear(); L.napkin.hide(); L.shut = L.brows = L.tip = L.lean = L.twist = 0; this.guest.mesh.visible = false; this.star = null; this.go = false; this.state = 'idle'; this.shot = 'face';
    if (!keep) for (const l of this.cards.all) l.on = false; L.free(0); L.free(1); this.script.run(this.back());
  }
  private *back(): Task { const L = this.leo; L.look = this.at; if (hypot(L.x - POST.x, L.z - POST.z) > 0.05) { yield* wait(0.6); L.go(POST.x, POST.z, -PI / 2); yield* until(() => L.arrived); } yield* this.wipe(); }
  /** Says something without stopping what he does. */
  remark(l: string) { this.leo.talks = this.env.say(l) * 0.72; }
  /** Begin: the first time with everything, later without the long way. */
  begin(order: number, how: 'first' | 'again' | 'known') { this.stop(); this.order = order; this.state = 'talk'; this.shot = 'face'; this.cut++; this.script.run(this.play(how)); }
  /** The player has counted. */
  got() { if (this.state === 'count') this.go = true; }
  private stop() { this.script.clear(); this.held.clear(); this.hung.clear(); for (const l of this.cards.all) l.on = false; this.leo.napkin.hide(); this.star = null; this.go = false; }

  /** Every frame. `at` is what he looks at when nothing else matters: the player's eyes. */
  update(dt: number, at: THREE.Vector3) {
    this.t += dt; this.at.copy(at); this.script.update(dt); this.leo.update(dt); if (this.state === 'count') this.calm += dt;
    let top = 0; for (const [l, h] of this.held) { Mx.copy(this.leo.arms[h.side].hand.wrist).multiply(h.m).decompose(l.p, l.q, V); l.under = top++ < 3 ? under(l.p.x, l.p.z, l.p.y) : -99; } // a pack has the shadow of a few cards, not of 28 on top of each other
    for (const [l, h] of this.hung) Mx.copy(this.leo.joint(4, new THREE.Matrix4())).multiply(h.m).decompose(l.p, l.q, V);
    if (this.guest.mesh.visible) this.lay(dt);
    this.cards.send();
  }
  readonly at = new THREE.Vector3();

  // -------------------------------------------------------------- pieces --
  private *say(line: string, rest = 0.35): Task { const s = this.env.say(line); this.leo.talks = s * 0.72; yield* wait(s + rest); }
  /** Put a card into a hand: its middle, its upper edge and its face in the frame of a right hand. */
  private take(l: Leaf, side: 0 | 1, mid: V3, up: V3, out: V3) { const k = side ? -1 : 1, q = facing([up[0], up[1], up[2] * k], [out[0], out[1], out[2] * k]); this.held.set(l, { side, m: new THREE.Matrix4().compose(new THREE.Vector3(mid[0], mid[1], mid[2] * k), q, ONE) }); }
  /** Keep it in the hand just as it is now. */
  private grab(l: Leaf, side: 0 | 1) { this.held.set(l, { side, m: new THREE.Matrix4().copy(this.leo.arms[side].hand.wrist).invert().multiply(new THREE.Matrix4().compose(l.p, l.q, ONE)) }); }

  /** Before anything begins: a towel between two hands. */
  private *wipe(): Task {
    const { leo: L, corners: [a, b] } = this, mid: V3 = [POST.x + 0.36, 1.05, POST.z];
    yield* all(L.to(1, { at: [mid[0], mid[1] - 0.012, mid[2] - 0.01], of: LAP, tips: [0.75, 0.1, 0.65], palm: UP }, 0.9, { grip: 'bowl' }), L.to(0, { at: [mid[0], mid[1] + 0.02, mid[2] + 0.02], of: LAP, tips: [0.72, 0.05, -0.68], palm: DOWN }, 0.9, { grip: 'let' }));
    a.set(mid[0] - 0.02, mid[1] + 0.005, mid[2] - 0.05); b.set(mid[0] + 0.03, mid[1] + 0.005, mid[2] + 0.05); L.napkin.spread(a, b); let t = 0;
    for (;;) {
      t += yield; const w = t * 4.1, slow = 0.6 + 0.4 * sin(t * 0.7), x = cos(w) * 0.026 * slow, z = sin(w) * 0.034 * slow, turn = 0.35 * sin(t * 0.43);
      L.set(1, { at: [mid[0] - x * 0.35, mid[1] - 0.012 + 0.006 * sin(w), mid[2] - 0.01 - z * 0.35], of: LAP, tips: [0.75, 0.1 + turn * 0.3, 0.65], palm: [turn * 0.4, 1, 0.1 * sin(w)] }); L.set(0, { at: [mid[0] + x, mid[1] + 0.022 + 0.004 * sin(w), mid[2] + 0.02 + z], of: LAP, tips: [0.72, 0.05 - turn * 0.2, -0.68], palm: [-turn * 0.3, -1, 0.12 * cos(w)] });
      a.set(mid[0] - 0.03 + x * 0.6, mid[1] + 0.006, mid[2] - 0.05 + z * 0.5); b.set(mid[0] + 0.035 + x * 0.6, mid[1] + 0.006, mid[2] + 0.05 + z * 0.5);
      const h = floor(t / 5) % 3; L.look = h === 1 ? this.at : h === 2 ? this.gaze.set(mid[0] + 2, 1.2, mid[2] + 1.5) : this.gaze.set(mid[0] + 0.02, mid[1], mid[2]);
    }
  }
  private gaze = new THREE.Vector3();
  /** Hands on the edge of the table. */
  private *settle(s = 0.7): Task { const { leo: L } = this, x = T.x - 0.4; yield* all(L.to(0, { at: [x, TOP + 0.016, T.z + 0.33], tips: [0.86, 0, -0.5], palm: DOWN }, s, { grip: 'flat', lift: 0.03 }), L.to(1, { at: [x, TOP + 0.016, T.z - 0.33], tips: [0.86, 0, 0.5], palm: DOWN }, s, { grip: 'flat', lift: 0.03 })); }
  /** An open hand toward somebody, and back. */
  private *offer(side: 0 | 1, s = 1.6): Task { const { leo: L } = this, k = side ? -1 : 1; yield* L.to(side, { at: [T.x - 0.3, TOP + 0.24, T.z + 0.24 * k], tips: [0.92, 0.16, 0.3 * k], palm: [0.1, 0.9, -0.42 * k] }, 0.55, { grip: 'bowl', lift: 0.04 }); yield* wait(s - 1.1); yield* L.to(side, { at: [T.x - 0.4, TOP + 0.016, T.z + 0.33 * k], tips: [0.86, 0, -0.5 * k], palm: DOWN }, 0.55, { grip: 'flat' }); }

  private *play(how: 'first' | 'again' | 'known'): Task {
    const { leo: L } = this; L.look = this.at; L.lean = 0.1; L.brows = 0.3; L.napkin.hide(); this.env.sound('cloth', 0.5);
    this.script.run(this.settle());
    if (how === 'first') {
      yield* wait(0.5); yield* this.say('Sit. You look like somebody who thinks of the seven of hearts.'); L.brows = 1; L.tip = 0.12; yield* wait(0.5); this.script.run(this.offer(1, 2.2)); L.brows = 0.2; L.tip = 0; yield* this.say('Everybody does. Think of another one.', 0.6);
      yield* this.read();
    } else if (how === 'known') { yield* wait(0.4); yield* this.say('Again? You know how it is done. You read about it.', 0); L.brows = 0.9; yield* wait(2); L.brows = 0.2; yield* this.say('It still works.', 0.2); } else { yield* wait(0.4); yield* this.say('Where were we. Ah.', 0.2); }
    yield* this.round(how === 'first');
  }

  // --------------------------------------------------------------- palm --
  /** His finger goes along the lines of the player's hand. */
  private *read(): Task {
    const { leo: L, guest: G, env } = this, lines = env.palm(); if (!lines.length) return;
    yield* this.say('Give me your hand. The right one. The left one lies.', 0.1);
    G.mesh.visible = true; this.guestAt = 0; G.grip('bowl', 6); this.shot = 'palm'; L.lean = 0.5; L.look = this.mid.set(T.x - 0.12, TOP + 0.04, T.z);
    for (let t = 0; t < 0.75;) { t += yield; this.guestAt = smooth(t / 0.75); }
    // His left hand takes the fingers, the right one reads.
    const P = (u: number, w: number, y = 0): V3 => [T.x - 0.05 - u, TOP + 0.062 + y, T.z - w];
    yield* all(L.to(1, { at: [T.x - 0.225, TOP + 0.016, T.z - 0.03], of: [0, -0.1, -0.012], tips: [0.8, -0.05, 0.6], palm: UP }, 0.7, { grip: 'bowl', lift: 0.03 }), L.to(0, { at: P(0.075, 0.045, 0.05), of: TIP, tips: [0.8, -0.55, -0.35], palm: [-0.45, -0.85, 0.1] }, 0.7, { grip: 'point', lift: 0.05 }));
    const WAYS: V3[][] = [[P(0.075, 0.036), P(0.05, 0.012), P(0.02, 0.01)], [P(0.074, -0.03), P(0.07, 0.0), P(0.084, 0.03)], [P(0.02, -0.005), P(0.05, -0.012), P(0.09, -0.012)]];
    for (const [i, l] of lines.entries()) {
      const [a, b, c] = WAYS[i % 3].map((p) => new THREE.Vector3(...p)), curve = new THREE.QuadraticBezierCurve3(a, b, c), s = env.say(l); L.talks = s * 0.7; L.look = this.mid;
      yield* L.to(0, { at: a, of: TIP, tips: [0.8, -0.55, -0.35], palm: [-0.45, -0.85, 0.1] }, 0.35, { lift: 0.02 });
      const long = s + 0.35; for (let t = 0; t < long;) { t += yield; const k = smooth(min(1, t / (long * 0.55))); curve.getPoint(k, V); V.y += 0.012 * smooth((t - long * 0.6) / 0.3); L.set(0, { at: V, of: TIP, tips: [0.8, -0.55 + 0.1 * k, -0.35], palm: [-0.45, -0.85, 0.1] }); if (t > long * 0.6) { L.look = this.at; L.brows = 0.8; } } L.brows = 0.2;
    }
    G.grip('rest', 5); this.script.run(this.settle(0.8)); for (let t = 0; t < 0.6;) { t += yield; this.guestAt = 1 - smooth(t / 0.6); } G.mesh.visible = false; L.lean = 0.1;
  }
  private mid = new THREE.Vector3();
  /** The player's hand on the table, palm up. */
  private lay(dt: number) {
    const G = this.guest, k = this.guestAt, x = T.x - 0.05 + (1 - k) * 0.42, y = TOP + 0.03 + 0.02 * sin(PI * k), z = T.z, q = turned(0, [-1, 0, 0], UP), m = (tips: V3, palm: V3, p: V3) => new THREE.Matrix4().compose(new THREE.Vector3(...p), turned(0, tips, palm), ONE);
    G.update(dt); G.place(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, ONE), m([-1, 0, 0.05], UP, [x + 0.25, y + 0.002, z - 0.012]), m([-0.72, -0.68, 0], [-0.6, 0.7, 0], [x + 0.25 + 0.194, y + 0.186, z - 0.012]));
  }

  // ---------------------------------------------------------------- deal --
  private lies(i: number, p: THREE.Vector3, q: THREE.Quaternion) { const [x, z] = slot(i); p.set(x + this.jit(i) * 0.0012, TOP + LOW, z + this.jit(i + 40) * 0.0012); q.copy(FLAT).premultiply(Q2.setFromAxisAngle(AY, this.jit(i + 80) * 0.022)); }
  private jit(i: number) { const v = sin((i + 1) * 91.7 + this.order * 17.3) * 43758.5; return (v - floor(v)) * 2 - 1; }

  private *round(first: boolean): Task {
    const { leo: L } = this, O = ORDERS[this.order];
    this.shot = 'table'; L.lean = 0.42; L.look = this.mid.set(T.x - 0.1, TOP, T.z); yield* this.deal(O); yield* this.settle(0.45);
    yield* this.explain(first, O); yield* this.count();
  }

  /** One card after the other out of the left hand: the right one draws it off, turns, and lets go. */
  private *deal(O: readonly number[]): Task {
    const { leo: L } = this, C = this.cards.all, pack: Goal = { at: [T.x - 0.4, TOP + 0.13, T.z - 0.16], tips: [0.62, 0.1, 0.78], palm: [0.12, 1, 0.05] };
    this.held.clear(); for (const l of C) l.on = false;
    L.look = this.mid; yield* all(L.to(1, { ...pack, at: [T.x - 0.52, TOP - 0.1, T.z - 0.2] }, 0.4, { grip: 'pack' }), L.to(0, { at: [T.x - 0.42, TOP + 0.12, T.z + 0.1], tips: [0.6, -0.3, -0.7], palm: DOWN }, 0.5, { grip: 'let' }));
    O.forEach((face, i) => { const l = C[i]; l.on = true; l.face = face; l.back = BACK; l.size = 1; l.curl = 0.4; l.roll = 0; this.take(l, 1, [0.006, -0.078, -0.029 - (N - 1 - i) * THICK], [0.42, -0.9, 0], [0, 0, 1]); });
    yield* L.to(1, pack, 0.4); this.env.sound('riffle', 0.5);
    const beat = 0.158, take = L.arms[0].solve({ at: [T.x - 0.372, TOP + 0.182, T.z - 0.108], of: PINCH, tips: [0.42, -0.42, -0.8], palm: [-0.35, -0.75, 0.2] }, new THREE.Vector3(), new THREE.Quaternion()), tq = turned(0, [0.42, -0.42, -0.8], [-0.35, -0.75, 0.2]), a = L.arms[0], to = new THREE.Vector3(), eq = new THREE.Quaternion(), goal = new THREE.Vector3(), quick = (k: number) => k * k * (3 - 2 * k);
    yield* L.to(0, { at: [T.x - 0.372, TOP + 0.2, T.z - 0.108], of: PINCH, tips: [0.42, -0.42, -0.8], palm: [-0.35, -0.75, 0.2] }, 0.3, { grip: 'pinch', rate: 14 });
    let t = 0, took = 0, gone = 0;
    while (gone < N) {
      t += yield; const i = min(N - 1, floor(t / beat)), u = t / beat - i;
      while (took < N && t >= (took + 0.14) * beat) this.draw(C[took++]);
      const [sx, sz] = slot(i); goal.set(sx - 0.02, TOP + 0.1, sz); to.copy(goal).sub(V.set(T.x - 0.372, TOP + 0.182, T.z - 0.108)); const far = min(0.24, to.length() * 0.52); to.setLength(far);
      const k = u < 0.12 ? 0 : u < 0.56 ? quick((u - 0.12) / 0.44) : u < 0.64 ? 1 : 1 - quick(min(1, (u - 0.64) / 0.36)), way = V.copy(to).setY(0).normalize(); turned(0, [way.x * 0.75 + 0.2, -0.45, way.z * 0.75 - 0.35], [-0.15 - 0.2 * k, -0.55, 0.5 * k - 0.5], eq);
      a.want = 1; a.p.copy(take).addScaledVector(to, k); a.p.y += 0.018 * sin(PI * k); a.q.copy(tq).slerp(eq, k * 0.85); a.hand.mix('let', 'pinch', u < 0.52 || u > 0.9 ? 1 : 0, 55);
      while (gone < took && t >= (gone + 0.54) * beat) { const l = C[gone]; this.held.delete(l); this.script.run(this.toss(l, gone)); gone++; }
    }
    yield* wait(0.1);
  }
  /** The right hand takes the top card by the corner that is nearest to it. */
  private draw(l: Leaf) {
    const w = this.leo.arms[0].hand.wrist, p = new THREE.Vector3(...PINCH).applyMatrix4(w), c = new THREE.Vector3(), best = new THREE.Vector3(), at = new THREE.Vector3().setFromMatrixPosition(w); let far = -1;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { c.set(a * W * 0.34, b * H * 0.38, 0).applyQuaternion(l.q).add(p); const d = c.distanceTo(at); if (d > far) { far = d; best.copy(c); } }
    l.p.copy(best); this.grab(l, 0);
  }
  /** Through the air to its place, over on its way. */
  private *toss(l: Leaf, i: number): Task {
    const p0 = l.p.clone(), q0 = l.q.clone(), p1 = new THREE.Vector3(), q1 = new THREE.Quaternion(); this.lies(i, p1, q1); const far = p0.distanceTo(p1), long = 0.2 + far * 0.32, y0 = p0.y;
    for (let t = 0; t < long;) {
      t += yield; const k = min(1, t / long), e = 1 - (1 - k) ** 2.1, up = (y0 - p1.y) * (1 - k) ** 1.4 + 0.075 * sin(PI * k ** 0.85);
      l.p.lerpVectors(p0, p1, e); l.p.y = p1.y + max(up, 0); Q.copy(q1).multiply(Q2.setFromAxisAngle(AY, PI * (1 - min(1, k / 0.82)))); l.q.copy(q0).slerp(Q, min(1, k * 2.6)); l.under = TOP; l.curl = 0.4 - 1.6 * sin(PI * k);
      if (hypot(l.p.x - p1.x, l.p.z - p1.z) < 0.05) l.p.y = max(l.p.y, p1.y + W * 0.5 * Math.abs(sin(PI * min(1, k / 0.82))));
    }
    l.p.copy(p1); l.q.copy(q1); l.curl = 0; this.env.sound('card', 0.7 + 0.3 * random());
  }

  // -------------------------------------------------------------- explain --
  private *explain(first: boolean, O: readonly number[]): Task {
    const { leo: L } = this, tap = (i: number, y = 0): Goal => { const [x, z] = slot(i); return { at: [x + 0.012, TOP + 0.008 + y, z], of: TIP, tips: [0.72, -0.66, -0.12], palm: [-0.62, -0.72, 0.1] }; };
    if (first) {
      // A card near the end of the first row, so that everybody sees how one goes on in the next.
      const s = 4, w = word(O[s]); L.lean = 0.62; this.script.run(this.speak(`Say I take the ${w}.`)); yield* L.to(0, tap(s, 0.03), 0.7, { grip: 'point', lift: 0.06 }); yield* L.to(0, tap(s), 0.16); this.env.sound('tap'); yield* wait(1.0);
      this.env.say(`${[...w.toUpperCase()].join(', ')}.`); L.talks = 1.6;
      for (let i = 1; i <= w.length; i++) { const far = (s + i) % 7 === 0; yield* L.to(0, tap(s + i, 0.014), far ? 0.42 : 0.2, { lift: far ? 0.07 : 0.02 }); yield* L.to(0, tap(s + i), 0.08); this.env.sound('tap'); yield* wait(0.12); }
      yield* wait(0.35); const n = ['', '', '', 'Three', 'Four', 'Five'][w.length]; yield* this.say(`${n} cards on. Like reading a book.`); this.script.run(this.settle(0.7)); L.lean = 0.12; L.look = this.at;
      yield* this.say('Now you. Any card in the top row. With your eyes. Do not tell me.', 0.5); yield* this.say('Spell it, land on a new one, spell that. Go on until a word does not fit any more. Remember where you stand.', 0.5);
    } else { L.look = this.at; L.lean = 0.12; yield* this.say('Any card in the top row. Spell it, move on, spell the next. Until a word does not fit any more.', 0.4); }
  }
  private *speak(l: string): Task { yield* this.say(l); }

  /** The napkin goes over his own head, and he waits for as long as it takes. */
  private *count(): Task {
    yield* this.hide(); this.calm = 0; this.go = false; this.state = 'count'; this.env.say('Take your time. I like it in here.'); this.leo.talks = 1.4;
    let next = 60; while (!this.go) { yield; if (this.calm > next) { this.env.sound('hum'); next = this.calm + 19; } }
    this.state = 'talk'; yield* this.collect(); yield* this.fling(); yield* this.verdict();
  }
  private *hide(): Task {
    const { leo: L, corners: [a, b] } = this, hem: V3 = [0.032, -0.15, -0.055], g = (side: 0 | 1, x: number, y: number, z: number, tips: V3, palm: V3): Goal => ({ at: [x, y, T.z + (side ? -z : z)], of: hem, tips: [tips[0], tips[1], side ? -tips[2] : tips[2]], palm: [palm[0], palm[1], side ? -palm[2] : palm[2]] });
    const X0 = POST.x; L.look = null; L.lean = 0;
    yield* all(...([0, 1] as const).map((s) => L.to(s, g(s, X0 + 0.27, TOP - 0.05, 0.12, [0.5, -0.8, -0.3], [-0.4, -0.2, -0.9]), 0.55, { grip: 'pinch' })));
    const hold = () => { for (const s of [0, 1] as const) { const p = s ? b : a; p.set(hem[0], hem[1], s ? -hem[2] : hem[2]).applyMatrix4(L.arms[s].hand.wrist); } };
    hold(); L.napkin.floor = TOP - 0.3; L.napkin.spread(a, b); this.env.sound('cloth'); const follow = this.script.run((function* (): Task { for (;;) { yield; hold(); } })());
    // Up in front of the face, over the top, and down behind the ears.
    yield* all(...([0, 1] as const).map((s) => L.to(s, g(s, X0 + 0.36, 1.86, 0.17, [0.2, 0.9, -0.2], [-0.8, 0.1, -0.5]), 0.75, { grip: 'pinch' })));
    yield* all(...([0, 1] as const).map((s) => L.to(s, g(s, X0 + 0.05, 1.93, 0.18, [-0.35, 0.86, -0.25], [-0.8, -0.3, -0.5]), 0.5, { ease: (k) => k * k * (3 - 2 * k) })));
    yield* all(...([0, 1] as const).map((s) => L.to(s, g(s, X0 - 0.13, 1.76, 0.17, [-0.75, 0.45, -0.3], [-0.45, -0.75, -0.4]), 0.4)));
    follow.return(undefined); this.top0 = L.napkin.stick(); for (const s of [0, 1] as const) L.arms[s].hand.grip('let', 14); this.env.sound('cloth', 0.6); L.shut = 1;
    yield* all(...([0, 1] as const).map((s) => L.to(s, g(s, X0 + 0.3, 1.5, 0.3, [0.3, 0.7, 0.1], [-0.7, 0.1, -0.7]), 0.45, { grip: 'let' }))); L.lean = 0.06; yield* this.settle(0.6);
  }
  /** Off again: he takes it by the crown. */
  private *show(): Task {
    const { leo: L } = this, c = this.crown, top = this.top0; L.napkin.get(top, c); const g = (x: number, y: number, z: number, tips: V3, palm: V3): Goal => ({ at: [x, y, z], of: PINCH, tips, palm });
    yield* L.to(0, g(c.x + 0.02, c.y + 0.015, c.z, [-0.2, 0.25, -0.95], [-0.2, -0.95, -0.2]), 0.6, { grip: 'let', lift: 0.05 }); L.arms[0].hand.grip('pinch', 20); yield* wait(0.18); L.napkin.pins.length = 0; L.napkin.pins.push({ i: top, at: c }); L.shut = 0; L.look = this.at; this.env.sound('cloth');
    const follow = this.script.run((function* (): Task { for (;;) { yield; c.set(PINCH[0], PINCH[1], PINCH[2]).applyMatrix4(L.arms[0].hand.wrist); } })());
    for (const [l] of this.hung) { this.hung.delete(l); this.script.run(this.flutter(l, new THREE.Vector3(0.5, 0.4, -0.3))); }
    yield* L.to(0, g(POST.x + 0.42, 1.62, T.z + 0.18, [0.7, 0.3, -0.5], [-0.3, -0.85, -0.3]), 0.5); yield* L.to(0, g(POST.x + 0.24, TOP - 0.02, T.z + 0.3, [0.5, -0.7, -0.3], [-0.6, -0.3, -0.6]), 0.55); L.napkin.pins.length = 0; follow.return(undefined); L.napkin.hide();
  }

  // ------------------------------------------------------------ and throw --
  /** Both hands sweep the cards into a heap, square it and take it up. */
  private *collect(): Task {
    const { leo: L } = this, C = this.cards.all, heap = new THREE.Vector3(T.x - 0.14, TOP, T.z); L.lean = 0.6; this.env.sound('slide');
    const g = (s: 0 | 1, x: number, z: number, tips: V3): Goal => ({ at: [x, TOP + 0.02, T.z + (s ? -z : z)], of: [0.002, -0.1, -0.012], tips: [tips[0], tips[1], s ? -tips[2] : tips[2]], palm: DOWN });
    yield* all(L.to(0, g(0, T.x - 0.02, 0.3, [0.95, -0.05, -0.2]), 0.55, { grip: 'fan', lift: 0.05 }), L.to(1, g(1, T.x - 0.02, 0.3, [0.95, -0.05, -0.2]), 0.55, { grip: 'fan', lift: 0.05 }));
    // Every card goes along from the moment a hand has come to it.
    for (let i = 0; i < N; i++) this.script.run(this.slip(C[i], i, heap));
    yield* all(L.to(0, g(0, T.x - 0.1, 0.066, [0.8, -0.05, -0.55]), 0.72, { grip: 'flat' }), L.to(1, g(1, T.x - 0.1, 0.066, [0.8, -0.05, -0.55]), 0.72, { grip: 'flat' })); yield* wait(0.05);
    // Squared between the two hands: a tap from the sides, one from the ends.
    const side = (s: 0 | 1, gap: number): Goal => ({ at: [T.x - 0.14, TOP + 0.03, T.z + (s ? -gap : gap)], of: [0, -0.1, -0.016], tips: [0.93, -0.3, s ? 0.12 : -0.12], palm: [0, -0.1, s ? 1 : -1] });
    this.script.run(this.square(heap, 0.62));
    yield* all(L.to(0, side(0, H / 2 + 0.02), 0.22, { grip: 'flat' }), L.to(1, side(1, H / 2 + 0.02), 0.22, { grip: 'flat' })); yield* all(L.to(0, side(0, H / 2 + 0.001), 0.1), L.to(1, side(1, H / 2 + 0.001), 0.1)); this.env.sound('square');
    yield* all(L.to(0, side(0, H / 2 + 0.018), 0.12), L.to(1, side(1, H / 2 + 0.018), 0.12)); yield* all(L.to(0, side(0, H / 2 + 0.001), 0.09), L.to(1, side(1, H / 2 + 0.001), 0.09)); this.env.sound('square', 0.8); yield* wait(0.1);
    // The right hand slides under it and lifts it off the table.
    this.script.run(this.settle1(1, 0.6));
    yield* L.to(0, { at: [heap.x - 0.012, TOP + 0.022, T.z + 0.012], of: [0.02, -0.115, -0.03], tips: [0.55, -0.35, -0.75], palm: DOWN }, 0.3, { grip: 'over', lift: 0.05 });
    for (let i = 0; i < N; i++) this.grab(C[i], 0); this.env.sound('peel', 0.6); L.lean = 0.02; L.look = null;
  }
  private *settle1(side: 0 | 1, s: number): Task { const k = side ? -1 : 1; yield* this.leo.to(side, { at: [T.x - 0.4, TOP + 0.016, T.z + 0.33 * k], tips: [0.86, 0, -0.5 * k], palm: DOWN }, s, { grip: 'flat', lift: 0.03 }); }
  private *slip(l: Leaf, i: number, heap: THREE.Vector3): Task {
    const p0 = l.p.clone(), q0 = l.q.clone(), off = Math.abs(p0.z - T.z), p1 = new THREE.Vector3(heap.x + gauss() * 0.022, TOP + LOW + this.rank(i) * 0.00042, heap.z + gauss() * 0.02), q1 = new THREE.Quaternion().setFromAxisAngle(AY, gauss() * 0.42 + (p0.z > T.z ? 0.12 : -0.12)).multiply(LONG), from = max(0, (0.27 - off) / 0.27) * 0.34;
    yield* wait(from); const long = 0.7 - from; for (let t = 0; t < long;) { t += yield; const k = smooth(min(1, t / long)); l.p.lerpVectors(p0, p1, k); l.p.y = TOP + LOW + (this.rank(i) * 0.00042 + 0.004 * sin(PI * k)) * min(1, k * 3); l.q.slerpQuaternions(q0, q1, k); }
  }
  /** The chosen one goes into the middle of the pack. */
  private rank(i: number) { return (i * 11 + 5) % N; }
  private *square(heap: THREE.Vector3, long: number): Task {
    yield* wait(0.2); const C = this.cards.all.slice(0, N), s = C.map((l) => ({ p: l.p.clone(), q: l.q.clone() })), p1 = new THREE.Vector3(); for (let t = 0; t < long - 0.2;) { t += yield; const k = smooth(min(1, t / (long - 0.2))); C.forEach((l, i) => { p1.set(heap.x + this.jit(i) * 0.0006, TOP + LOW + this.rank(i) * THICK, heap.z + this.jit(i + 9) * 0.0006); l.p.lerpVectors(s[i].p, p1, k); l.q.slerpQuaternions(s[i].q, LONG, k); }); }
  }

  /** Weighs the pack twice, and over the shoulder with it. He has a napkin on his head. */
  private *fling(): Task {
    const { leo: L } = this, C = this.cards.all, lap: V3 = [0.004, -0.088, -0.026], X0 = POST.x, Z = T.z, star = ends[this.order]; this.shot = 'wall'; L.look = null;
    yield* L.to(0, { at: [X0 + 0.42, 1.12, Z + 0.24], of: lap, tips: [0.9, 0.1, -0.35], palm: [0, 1, -0.05] }, 0.75, { grip: 'bowl', rate: 6, lift: 0.05 });
    for (let i = 0; i < N; i++) { const l = C[i]; this.held.delete(l); this.take(l, 0, [lap[0], lap[1], lap[2] - 0.002 - this.rank(i) * THICK], [0.3, -0.95, 0], [0, 0, -1]); }
    const bob = (y: number): Goal => ({ at: [X0 + 0.42, y, Z + 0.24], of: lap, tips: [0.9, 0.1, -0.35], palm: [0, 1, -0.05] }); L.tip = 0.14; yield* wait(0.25);
    for (const y of [1.17, 1.1, 1.18, 1.1]) yield* L.to(0, bob(y), y > 1.15 ? 0.24 : 0.27); yield* wait(0.35); L.tip = 0;
    // Down and forward, then up past the ear and out of the hand behind him.
    L.twist = -0.12; yield* L.to(0, { at: [X0 + 0.5, 0.98, Z + 0.34], of: lap, tips: [0.8, -0.35, 0.1], palm: [0.35, 0.9, 0] }, 0.3, { grip: 'bowl' }); L.twist = -0.42; L.lean = -0.1;
    const a = L.arms[0], pts = [a.p.clone(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], qs = [a.q.clone(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
    ([[[X0 + 0.34, 1.42, Z + 0.4], [0.35, 0.9, 0.05], [-0.8, 0.45, 0]], [[X0 - 0.02, 1.86, Z + 0.4], [-0.45, 0.88, 0.05], [-0.85, -0.4, 0.05]], [[X0 - 0.3, 1.74, Z + 0.46], [-0.95, 0.1, 0.15], [-0.2, -0.95, 0]]] as [V3, V3, V3][]).forEach(([at, tips, palm], i) => a.solve({ at, of: lap, tips, palm }, pts[i + 1], qs[i + 1]));
    const curve = new THREE.CatmullRomCurve3(pts); let out = false;
    for (let t = 0; t < 0.36;) {
      t += yield; const k = min(1, (t / 0.36) ** 1.55) * 3, i = min(2, floor(k)); a.p.copy(curve.getPoint(k / 3)); a.q.slerpQuaternions(qs[i], qs[i + 1], k - i);
      if (!out && k > 2.25) { out = true; a.hand.grip('fan', 45); this.env.sound('burst'); this.held.clear(); let hit = false; for (let j = 0; j < N; j++) this.script.run(this.fly(C[j], j === star, j === (star + 9) % N, () => { if (!hit) { hit = true; this.env.sound('slap'); } })); this.star = C[star]; }
    }
    yield* wait(0.16); L.twist = 0; L.lean = 0.02; this.script.run(L.to(0, { at: [X0 + 0.36, 1.2, Z + 0.3], tips: [0.85, 0.35, -0.2], palm: [0.2, 0.8, -0.5] }, 0.8, { grip: 'bowl' })); yield* wait(0.9); this.script.run(this.settle1(0, 0.8)); yield* wait(1.0); this.shot = 'stuck'; yield* wait(1.7);
  }
  /** To the wall. One stays there, one comes down on his head, all others come down like leaves. */
  private *fly(l: Leaf, stays: boolean, crowns: boolean, hit: () => void): Task {
    const p0 = l.p.clone(), q0 = l.q.clone(), to = stays ? SPOT.clone() : new THREE.Vector3(ROOM.x0 + 0.03, min(ROOM.top - 0.12, SPOT.y + 0.05 + gauss() * 0.62), SPOT.z - 0.12 + gauss() * 1.05), long = stays ? 0.4 : 0.36 + random() * 0.22, axis = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(), speed = 8 + random() * 16, q1 = facing([0, 1, 0.07], [1, 0, 0]), rise = 0.1 + random() * 0.12;
    for (let t = 0; t < long;) { t += yield; const k = min(1, t / long); l.p.lerpVectors(p0, to, k); l.p.y += rise * 4 * k * (1 - k); l.q.copy(q0).premultiply(Q.setFromAxisAngle(axis, speed * t)); if (stays) l.q.slerp(q1, smooth(k * 1.05)); l.curl = 3 * sin(t * 40); l.size = 1 + BIG * k; l.under = under(l.p.x, l.p.z, l.p.y); }
    hit();
    if (stays) { l.p.copy(SPOT); l.q.copy(q1); l.under = -99; for (let t = 0; t < 0.5;) { t += yield; const e = Math.exp(-t * 9) * sin(t * 70); l.curl = 5 * e; l.q.copy(q1).multiply(Q.setFromAxisAngle(AZ, 0.05 * e)); } l.curl = 0.6; l.q.copy(q1); return; }
    if (crowns) { yield* this.crowned(l); return; }
    yield* this.flutter(l, new THREE.Vector3(0.6 + random() * 1.9, random() * 0.9, gauss() * 1.1));
  }
  private flutter(l: Leaf, v: THREE.Vector3): Task { return flutter(l, v, () => this.env.sound('leaf', 0.5)); }
  /** Very slowly onto the napkin. */
  private *crowned(l: Leaf): Task {
    const p0 = l.p.clone(), q0 = l.q.clone(), top = this.top0, end = new THREE.Vector3(), q1 = facing([0.9, 0, 0.35], UP);
    for (let t = 0; t < 1.9;) { t += yield; const k = min(1, t / 1.9), e = 1 - (1 - k) ** 1.6; this.leo.napkin.get(top, end); if (!this.leo.napkin.mesh.visible) { yield* this.flutter(l, new THREE.Vector3()); return; } end.y += 0.008; l.p.lerpVectors(p0, end, e); l.p.y = p0.y + (end.y - p0.y) * k * k + 0.42 * sin(PI * k); l.p.z += 0.12 * sin(k * 11) * (1 - k); l.q.copy(q0).slerp(Q.setFromAxisAngle(AX, 0.8 * sin(k * 11) * (1 - k)).multiply(q1), min(1, k * 3)); l.under = -99; }
    this.hung.set(l, { m: new THREE.Matrix4().copy(this.leo.joint(4, Mx)).invert().multiply(new THREE.Matrix4().compose(l.p, l.q, ONE)) }); this.env.sound('leaf', 0.8);
  }

  // -------------------------------------------------------------- verdict --
  private *verdict(): Task {
    this.state = 'ask'; const a = yield* answer(this.env.ask('Is that the one?', ['That is mine', 'That is not mine'])); this.state = 'talk'; const L = this.leo, l = this.star!, c = l.face; if (a === null) { this.env.leave(); return; }
    this.shot = 'wall'; yield* this.show();
    if (a === 0) {
      L.brows = 0.9; yield* this.say('Of course it is.', 0.5); L.brows = 0.2; yield* this.say('It stays here. They all do.', 0.1); yield* this.peel(l); this.shot = 'ceiling';
      yield* this.up(l); this.env.over(true, c); this.shot = 'mine'; return;
    }
    // Not a word.
    yield* wait(0.5); yield* this.peel(l); L.look = this.at; const hx = T.x - 0.02, hz = T.z + 0.1; L.go(POST.x, POST.z, -PI / 2, 1.0); yield* until(() => L.arrived); L.lean = 0.2; this.shot = 'held';
    const held = (up: V3, palm: V3): Goal => ({ at: [hx - 0.06, 1.2, hz], of: PINCH, tips: up, palm }); this.held.delete(l); this.take(l, 0, [PINCH[0] + 0.012, PINCH[1] - 0.034, PINCH[2]], [0.45, -0.89, 0], [-0.55, -0.3, 0.8]);
    yield* L.to(0, held([0.25, 0.75, -0.6], [-0.75, 0, -0.65]), 0.8, { grip: 'pinch' }); l.back = AGAIN; yield* wait(0.75);
    // Round it goes. Meanwhile the next order lies on the table behind it.
    this.env.sound('peel', 0.5); const m0 = this.held.get(l)!.m.clone(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m0.decompose(p, q, s); for (let t = 0; t < 0.42;) { t += yield; const k = smooth(min(1, t / 0.42)); this.held.get(l)!.m.compose(p, Q.copy(q).multiply(Q2.setFromAxisAngle(AY, PI * k)), ONE); }
    this.env.over(false, c); yield* wait(2.6); this.relay(l); this.shot = 'table'; L.look = this.mid.set(T.x - 0.1, TOP, T.z); this.script.run(this.pocket(l)); yield* wait(1.6);
    yield* this.count();
  }
  /** The next order, all at once. */
  private relay(l: Leaf) {
    this.order = (this.order + 1) % ORDERS.length; const C = this.cards.all, i = C.indexOf(l), spare = C[N + 1], O = ORDERS[this.order]; [C[i], C[N + 1]] = [spare, l];
    for (let k = 0; k < N; k++) { const c = C[k]; this.hung.delete(c); this.held.delete(c); c.on = true; c.face = O[k]; c.back = BACK; c.curl = c.roll = 0; c.under = TOP; c.size = 1; this.lies(k, c.p, c.q); }
  }
  private *pocket(l: Leaf): Task { const L = this.leo; yield* L.to(0, { at: [POST.x + 0.24, TOP - 0.05, T.z + 0.3], of: PINCH, tips: [0.4, -0.8, -0.2], palm: [-0.6, -0.2, -0.7] }, 0.6); this.held.delete(l); l.on = false; yield* this.settle(0.5); }
  /** To the wall and the card off it. */
  private *peel(l: Leaf): Task {
    const L = this.leo; L.free(0); L.free(1); L.lean = 0; L.look = SPOT; L.go(SPOT.x + 0.52, SPOT.z - 0.12, PI / 2, 1.05); this.script.run((function* (): Task { for (let t = 0; t < 1.2;) { t += yield; l.size = 1 + BIG * (1 - smooth(t / 1.2)); } })()); yield* until(() => L.arrived); yield* wait(0.1);
    yield* L.to(0, { at: [SPOT.x + 0.03, SPOT.y - 0.02, SPOT.z - 0.026], of: PINCH, tips: [-0.72, 0.5, 0.45], palm: [-0.5, -0.1, 0.85] }, 0.7, { grip: 'let' }); L.arms[0].hand.grip('pinch', 14); yield* wait(0.22);
    // A corner first, then all of it.
    this.env.sound('peel'); const p0 = l.p.clone(), q0 = l.q.clone(); for (let t = 0; t < 0.3;) { t += yield; const k = smooth(t / 0.3); l.curl = 0.6 + 5 * k; l.roll = 3 * k; l.p.copy(p0); l.p.x += 0.012 * k; l.q.copy(q0).multiply(Q.setFromAxisAngle(AY, 0.25 * k)); }
    this.grab(l, 0); l.under = -99; this.script.run((function* (): Task { for (let t = 0; t < 0.4;) { t += yield; const k = 1 - smooth(t / 0.4); l.curl = 0.6 + 5 * k; l.roll = 3 * k; } })());
    yield* L.to(0, { at: [SPOT.x + 0.3, 1.42, SPOT.z - 0.1], of: PINCH, tips: [-0.3, 0.75, 0.55], palm: [-0.8, -0.1, 0.55] }, 0.6); L.look = l.p; yield* wait(0.5);
  }
  /** One flick, and it sticks above everybody's head. */
  private *up(l: Leaf): Task {
    const L = this.leo, top = this.top; L.look = top; yield* L.to(0, { at: [SPOT.x + 0.42, 1.3, SPOT.z - 0.1], of: PINCH, tips: [-0.2, 0.5, 0.8], palm: [-0.3, 0.8, -0.4] }, 0.35); this.script.run(L.to(0, { at: [SPOT.x + 0.4, 2.02, SPOT.z - 0.02], of: PINCH, tips: [0, 0.98, 0.1], palm: [-0.9, 0.2, 0.1] }, 0.26, { grip: 'let', rate: 30, ease: (k) => k * k * (2 - k) })); yield* wait(0.16);
    this.held.delete(l); const p0 = l.p.clone(), q0 = l.q.clone(), q1 = facing([-1, 0, 0.12], DOWN); this.env.sound('burst', 0.3); for (let t = 0; t < 0.42;) { t += yield; const k = min(1, t / 0.42), e = 1 - (1 - k) ** 1.7; l.p.lerpVectors(p0, top, e); l.q.copy(q0).premultiply(Q.setFromAxisAngle(AY, 14 * t)).slerp(q1, smooth(k)); }
    l.p.copy(top); l.q.copy(q1); l.curl = 0.4; this.env.sound('ceiling'); this.script.run(this.settleFar()); yield* wait(1.2);
  }
  private *settleFar(): Task { const L = this.leo; yield* wait(0.5); L.free(0); L.look = this.at; }
  /** Its place on the ceiling, among all others. */
  readonly top = new THREE.Vector3(SPOT.x + 1.25, ROOM.top - 0.014, SPOT.z - 0.15);
}
