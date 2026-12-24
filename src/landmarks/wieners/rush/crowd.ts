import * as THREE from 'three';
import { DOING, Sketch } from '../../../anim/modes';
import type { Game } from '../../../game/game';
import { type Folk, folk, People, type Person, WEAR } from '../../../render/people';
import { M } from '../../../game/art';
import { Shape } from '../../../world/build/shape';
import { ease, warm } from '../../shows/kit';
import { HUT, SILL, STREET } from './place';

/** The line at the window: six at a time, seen from behind the counter from the chest up, and Ro among them with her tongs. Whoever is served walks off to the right and comes back as somebody else. */
const { abs, cos, max, min, PI, sin } = Math, TAU = PI * 2;
type Spot = readonly [x: number, z: number];
/** Where they stand while somebody works, so that one sees all of them, and where they wait when nobody does: there is a way to the hat then. */
const LINE: readonly Spot[] = [[0.72, -7.60], [1.10, -8.36], [1.22, -9.06], [2.0, -9.95], [2.35, -8.92], [2.55, -7.98]], WAIT: readonly Spot[] = [[0.75, -7.55], [1.2, -8.15], [1.85, -7.75], [2.5, -8.2], [2.75, -7.45], [3.2, -8.05]];
const OFF: readonly Spot[] = [[1.45, -6.5], [1.5, -3.4]], IN: Spot = [4.2, -10.6];
/** A phone held upright shows only the middle of the window: everybody moves closer together there. */
const TALL: readonly Spot[] = [[0.72, -8.22], [1.35, -8.72], [1.9, -8.12], [2.5, -8.6], [3.1, -8.05], [3.4, -8.75]];
/** Where Ro stands while somebody works, and what she knocks on. */
export const RO = (tall: boolean): Spot => (tall ? [0.98, -7.62] : [0.98, -6.95]);
/** She stands on a milk crate, to see over their heads. */
export const CRATE = 0.24;

interface One {
  p: Person; ph: number; S: Sketch; kid: boolean; packet: THREE.Object3D;
  /** On the way: from, over, to, and when. */
  way: Spot[] | null; t0: number; t1: number;
  /** Took the packet at, and gives it back at; Infinity if it was right. */
  took: number; gives: number; leaves: number;
}
/** What everybody does at once: how much they move with the beat, clap on two and four, and gasp, each from 0 to 1. */
export interface Mood { bob: number; clap: number; gasp: number; beat: number }

/** Winter coats and wool hats, plain and one colour each, but not all of them the colour of the night. */
const COATS = [0x8a4a3c, 0x3d6d82, 0xb8955a, 0x587a55, 0x6b5a8e, 0x9c6a44, 0x4a608f, 0x9b9a8f, 0x7f3f55, 0xc9b38c], CAPS = [0xc25a45, 0x5b7fa3, 0xd0a24a, 0x6f8f63, 0x8d7aa8, 0xb9b3a4];

export class Crowd {
  readonly people: People;
  readonly all: One[] = [];
  readonly mood: Mood = { bob: 0, clap: 0, gasp: 0, beat: 0 };
  private pom: THREE.Mesh; private breath = 0; private T = 0;
  /** Is there a line at all? */
  on = false; private working = false;
  /** The picture is higher than it is wide. */
  tall = false;
  private get line() { return this.tall ? TALL : LINE; }

  constructor(private g: Game, packet: () => THREE.Object3D, pom: THREE.Mesh, private rnd: () => number = Math.random) {
    this.people = new People(8, 60, 30); this.pom = pom; pom.visible = false; this.people.root.add(pom); this.people.root.visible = false;
    g.stage.scene.add(this.people.root);
    for (let i = 0; i < 6; i++) {
      const one: One = { p: null!, ph: i * 0.171 + 0.05, S: new Sketch(), kid: false, packet: packet(), way: null, t0: 0, t1: 0, took: Infinity, gives: Infinity, leaves: Infinity };
      one.packet.visible = false; this.people.root.add(one.packet);
      one.p = this.people.add({ x: 0, y: 0, z: 0, folk: this.dress(false), phase: one.ph, scale: 0.95 + 0.1 * this.rnd() });
      this.all.push(one);
    }
  }
  private get cold() { return !warm(this.g) || this.g.stage.conditions.snowCover > 0.05; }
  private dress(kid: boolean): Folk {
    const f = folk(this.rnd, { cold: this.cold || kid }); f.wear &= ~(WEAR.backpack | WEAR.bag);
    if (!kid && this.cold) { f.top = COATS[Math.floor(this.rnd() * COATS.length)]; f.accent = CAPS[Math.floor(this.rnd() * CAPS.length)]; f.wear |= WEAR.coat; if (this.rnd() < 0.3) f.wear |= WEAR.beanie; }
    if (!kid) return f;
    return { skin: f.skin, hair: f.hair, top: 0x2f6fa8, low: 0x39424c, accent: 0xf0b429, wear: WEAR.coat | WEAR.beanie };
  }
  private put(o: One, [x, z]: Spot) { const [X, , Z] = HUT.world(x, 0, z), y = this.g.world.surface(X, Z).y; o.p.x = X; o.p.y = Math.abs(y - HUT.y - STREET) < 0.6 ? y : HUT.y + STREET; o.p.z = Z; }
  private at(o: One): Spot { const [x, , z] = HUT.local(o.p.x, o.p.y, o.p.z); return [x, z]; }
  private go(o: One, way: Spot[], t0: number, t1: number) { o.way = [this.at(o), ...way]; o.t0 = t0; o.t1 = t1; }
  private lay(spots: readonly Spot[]) { this.all.forEach((o, i) => { o.way = null; o.took = o.gives = o.leaves = Infinity; this.put(o, spots[i]); this.free(o); }); }
  private free(o: One) { o.p.holds = undefined; o.packet.visible = false; }

  /** The line that waits at night, or nobody. */
  show(on: boolean) { if (on === this.on) return; this.on = on; this.people.root.visible = on; if (on) { this.all.forEach((o) => { o.kid = false; o.p.scale = 0.95 + 0.1 * this.rnd(); o.p.folk = this.dress(false); }); this.lay(this.working ? this.line : WAIT); } else this.lay(WAIT); }
  /** Somebody has put on the hat. `kid` tells for the next six whether it is a child. */
  begin(kid: (n: number) => boolean) { this.working = true; if (!this.on) this.show(true); this.all.forEach((o, i) => { this.become(o, kid(i)); }); this.lay(this.line); this.mood.bob = this.mood.clap = this.mood.gasp = 0; }
  end() { this.working = false; this.mood.bob = this.mood.clap = this.mood.gasp = 0; if (this.on) this.lay(WAIT); }
  private become(o: One, kid: boolean) { o.kid = kid; o.p.scale = kid ? 0.745 : 0.95 + 0.1 * this.rnd(); o.p.folk = this.dress(kid); }

  get front() { return this.all[0]; }
  /** Where a packet has to fly to, in the frame of the hut. */
  hands(): [number, number, number] { return this.taker ?? this.reach(this.all[0]); }
  private taker: [number, number, number] | null = null;
  private reach(o: One): [number, number, number] { const [x, z] = this.at(o); return [x - 0.30, o.kid ? 1.16 : 1.12, z]; }
  /** The one in front has it from second `t` on. If it is wrong, it comes back at `back`. Then they leave, and the rest moves up; a new one comes who is a child if `kid`. */
  take(t: number, beat: number, wrong: boolean, kid: boolean) {
    const o = this.all.shift()!; this.all.push(o); this.taker = this.reach(o); this.later.push({ t: t + 0.05, f: () => { if (!wrong) this.taker = null; } }, { t: t + 1.3 * beat, f: () => { this.taker = null; } });
    o.took = t; o.gives = wrong ? t + 0.95 * beat : Infinity; o.leaves = t + (wrong ? 1.45 : 1.25) * beat;
    this.go(o, [...OFF], o.leaves, o.leaves + max(2.0, 4 * beat));
    this.later.push({ t: o.t1, f: () => { this.free(o); o.took = o.gives = o.leaves = Infinity; this.become(o, kid); this.put(o, IN); this.go(o, [this.line[5]], this.T, this.T + 1.6); } });
    this.all.slice(0, 5).forEach((q, i) => { const s = i ? t + (0.9 + 0.35 * i) * beat : o.leaves + 0.12 * beat; this.go(q, [this.line[i]], s, s + (i ? 1.7 : 1.25) * beat); });
  }
  private later: { t: number; f: () => void }[] = [];
  /** Times that were planned mean nothing any more: a break. */
  drop() { for (const l of this.later.splice(0)) l.f(); this.taker = null; this.lay(this.line); }

  update(dt: number, T: number) {
    const { g, people: P, mood: m } = this; this.T = T;
    if (!this.on) return;
    for (let i = this.later.length - 1; i >= 0; i--) if (T >= this.later[i].t) this.later.splice(i, 1)[0].f();
    const face = HUT.yaw(-1, 0), cam = g.stage.camera.position;
    this.all.forEach((o, i) => {
      const p = o.p; let yaw = face + 0.16 * sin(o.ph * 40), walks = false;
      if (o.way) {
        const k = (T - o.t0) / (o.t1 - o.t0), w = o.way;
        if (k >= 1) { this.put(o, w[w.length - 1]); o.way = null; } else if (k > 0) {
          // Along the corners of the way at an even pace, gently off and gently home.
          const L = w.slice(1).map((q, j) => Math.hypot(q[0] - w[j][0], q[1] - w[j][1])), all = L.reduce((a, b) => a + b, 0); let d = (w.length > 2 ? k * (0.35 + 0.65 * Math.min(1, k * 3)) : ease(k, 0, 1)) * all, j = 0;
          while (j < L.length - 1 && d > L[j]) d -= L[j++];
          const f = min(1, d / (L[j] || 1)), a = w[j], b = w[j + 1]; this.put(o, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); walks = all > 0.05;
          const [dx, dz] = [b[0] - a[0], b[1] - a[1]]; if (w.length > 2 || Math.hypot(dx, dz) > 1.2) yaw = HUT.yaw(dx, dz);
        }
      }
      let turn = (yaw - p.yaw) % TAU; if (turn > PI) turn -= TAU; else if (turn < -PI) turn += TAU; p.yaw += turn * (1 - Math.exp(-9 * dt));
      const has = T >= o.took && T < o.gives;
      if (has) { p.holds = [o.packet, null]; o.packet.visible = true; } else if (p.holds) this.free(o);
      if (T > o.gives + 0.2 || T > o.t1) { if (o.took < T && !o.way) o.took = o.gives = Infinity; }
      if (walks) { p.pose = null; p.mode = 'walk'; p.speed = 1.2; } else { p.mode = 'stand'; p.pose = () => this.pose(o, i); }
      // Eyes: the one in front on the hands behind the counter, then on what they got; the others here and there.
      p.look = has ? null : i === 0 || m.gasp > 0.1 ? cam : sin(T * 0.23 + o.ph * 31) > 0.35 ? cam : null;
    });
    // The child is known by its hat. Nothing else of it can be seen.
    const k = this.all.find((o) => o.kid); this.pom.visible = !!k;
    if (k) { const s = k.p.scale; this.pom.position.set(k.p.x, k.p.y + 1.80 * s - 0.02 * this.dip(k), k.p.z); }
    P.update(cam);
    if (this.cold && dt > 0 && (this.breath -= dt) < 0) { this.breath = 0.35 + Math.random() * 0.5; const o = this.all[Math.floor(Math.random() * 6)], s = o.p.scale, c = -sin(o.p.yaw), z = -cos(o.p.yaw); g.fx.add(o.p.x + c * 0.16, o.p.y + 1.52 * s, o.p.z + z * 0.16, c * 0.22, 0.1, z * 0.22, 1.1, 0.07, 0xdfe6ee, 0.22, 0.2, 0); }
  }
  private dip(o: One) { const b = this.mood.beat + (o.ph % 0.08); return this.mood.bob * abs(cos(b * PI)); }

  private pose(o: One, i: number) {
    const { mood: m, T } = this, S = o.S.rest(), p = S.p; DOING.stand(S, T, o.ph, 0);
    const d = this.dip(o); p.hip[1] -= 0.028 * d; p.look += 0.10 * d * m.bob; p.hip[2] += 0.02 * m.bob * sin(m.beat * PI + (i & 1 ? PI : 0));
    if (m.clap > 0.01) {
      // Together on two and four.
      const b = ((m.beat % 2) + 2) % 2, near = min(abs(b - 1), 1), open = 0.03 + 0.17 * ease(near, 0, 0.55), k = m.clap; const z = p.hip[2];
      S.hand(0, 0.29, 1.27, z + open * k + 0.2 * (1 - k)).hand(1, 0.29, 1.25, z - open * k - 0.2 * (1 - k)).bend(0, -0.25, -1, 0.85).bend(1, -0.25, -1, -0.85).palm(0, -0.1, -0.1, -1).palm(1, 0.1, 0.1, 1).tips(0, 0.55, 0.85, -0.1).tips(1, 0.6, 0.8, 0.2); p.grip[0] = p.grip[1] = 0.1;
    }
    if (m.gasp > 0.01) {
      const k = m.gasp; p.lean += 0.20 * k; p.look -= 0.12 * k; p.shrug[0][0] = p.shrug[1][0] = 0.12 * k; p.chest[1] -= 0.05 * k;
      if (i % 3 !== 1) S.hand(0, 0.15 + 0.10 * k, 1.05 + 0.50 * k, 0.24 - 0.14 * k).hand(1, 0.15 + 0.10 * k, 1.05 + 0.50 * k, -0.24 + 0.14 * k).bend(0, 0.2, -1, 0.7).bend(1, 0.2, -1, -0.7).palm(0, -0.5, 0, -1).palm(1, -0.5, 0, 1).tips(0, -0.2, 1, -0.1).tips(1, -0.2, 1, 0.1); else S.hand(0, 0.24, 1.0 + 0.52 * k, 0.05).bend(0, 0.1, -1, 0.7).palm(0, -1, 0, 0).tips(0, 0, 0.4, -1);
      p.grip[0] = p.grip[1] = 0.12;
    }
    const s = T - o.took, up = i === 5 || s > -0.7 ? ease(s, -0.55, -0.05) * (this.wrong(o) ? 1 - ease(T, o.gives, o.gives + 0.18) : 1) : 0;
    if (up > 0) { // hands out for the packet, then a look at it
      const a = ease(s, 0.05, 0.3), y = 1.20 - 0.02 * a, x = 0.46 - 0.14 * a, w = this.wrong(o) ? 0.10 * sin(max(0, s - 0.25) * 16) * a : 0;
      S.hand(0, 0.1 + (x - 0.1) * up, 0.9 + (y - 0.9) * up, 0.2 - 0.12 * up).hand(1, 0.1 + (x - 0.1) * up, 0.9 + (y - 0.92) * up, -0.2 + 0.12 * up).palm(0, 0, 1, -0.35).palm(1, 0, 1, 0.35).tips(0, 1, 0.1, -0.35).tips(1, 1, 0.1, 0.35).bend(0, -0.3, -1, 0.6).bend(1, -0.3, -1, -0.6); p.grip[0] = p.grip[1] = 0.3;
      p.look = 0.42 * a; p.lean += 0.10 * up * (1 - a); p.face = w * 2.4; if (!this.wrong(o)) p.look += 0.16 * max(0, sin(max(0, s - 0.32) * 12)) * a;
    }
    return p;
  }
  private wrong(o: One) { return o.gives < Infinity; }
  /** How high the sill is above the feet of somebody outside, for whoever puts something there. */
  static readonly sill = SILL - STREET;
  dispose() { this.people.root.removeFromParent(); this.people.dispose(); }
}

/** Tongs, in the frame of a hand that holds them: they stick out on the side of the thumb. */
export function tongs(): Shape {
  const s = new Shape(), y = -0.075, z = -0.03;
  for (const e of [1, -1]) { s.beam([-0.05, y, z], [0.10, y + e * 0.013, z], 0.012, 0xc4261a); s.beam([0.10, y + e * 0.013, z], [0.25, y + e * 0.017, z], 0.009, 0xc3cacd, M.GLOSS); s.beam([0.25, y + e * 0.017, z], [0.285, y + e * 0.006, z], 0.013, 0xc3cacd, M.GLOSS); }
  return s;
}

/** Ro at the window: she calls with her whole arm. `until` is the time to the next stroke, `ago` since the last one. */
export function calls(S: Sketch, t: number, ago: number, until: number, slap: boolean) {
  S.rest(); DOING.stand(S, t, 0.2, 0);
  const p = S.p, W = 0.26, k = until < W ? 1 - until / W : 0, lift = k > 0 ? sin(k ** 0.75 * PI) * (slap ? 0.24 : 0.13) : 0, hit = ago < 0.1 ? 1 - ago / 0.1 : 0;
  // Tongs in the right hand over the shelf, the other hand on the hip.
  S.hand(0, 0.50, 1.20 + lift - 0.02 * hit, 0.13).bar(0, 0.80, -0.58, -0.12).bend(0, -0.35, -1, 0.55); p.grip[0] = 0.95; p.shrug[0][1] = 0.2;
  S.hand(1, 0.015, 0.995, -0.225).bend(1, -0.35, 0, -1).tips(1, 0.75, -0.45, 0.5).palm(1, 0, 0, 1); p.grip[1] = 0.12;
  p.lean = 0.10 + 0.05 * lift; p.look = 0.10 + 0.05 * hit; p.twist = 0.10; p.tilt = 0.05 * sin(t * 0.7);
  return p;
}
