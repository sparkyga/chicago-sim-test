import { Band, nerve, run_over, trouble, type Draw, type Scene } from './band';
import type { Cart } from './carts';
import { FRAMES, LOOKS, type KindId } from './kinds';
import { HARD, SOFT, type Land, type Spot, type Tree } from './land';
import { clamp, Critter, gain, heading, lerp, TAU, turnBy, type Mood } from './moves';
import { PITCH, ROLL } from './skin';
import { trunkAt } from '../../render/species';

const GROUND = new Set([...HARD, ...SOFT, 14, 24]);
/** Thickness of a trunk at a height, as the trees are drawn. */
const girth = (t: Tree, y: number) => trunkAt(t.kind, t.h, y - t.y, t.lift) * 0.97;

/** One four-legged animal on its own feet: runs from place to place and keeps its feet on the ground. */
abstract class Loner extends Band {
  readonly c: Critter;
  protected goal: Spot | null = null;
  protected left = 1 + Math.random() * 3;
  protected floor: number;
  /** Shrinks into a hole, a hedge or the leaves, and comes out again. */
  protected shown = 1; protected hide = 0;
  /** Gets under things that others have to go round. */
  protected creeps = false;
  /** Where it sets its feet. Null: it crosses roads as well. */
  protected on: Set<number> | null = GROUND;
  /** Seconds without getting on. */
  private jam = 0;

  constructor(kind: KindId & keyof typeof FRAMES, at: Spot, look: number, size: number) {
    super(kind);
    this.c = new Critter(FRAMES[kind], LOOKS[kind] + look, size);
    this.c.put(at.x, at.y, at.z, Math.random() * TAU);
    this.floor = at.y; this.x = at.x; this.y = at.y; this.z = at.z;
  }
  seen() { return this.shown > 0.6 ? [this.c] : []; }
  /** Run towards the goal. Gives true on arrival. */
  protected run(s: Scene, speed: number, nimble = 9) {
    const { c, goal: g } = this, { dt } = s;
    if (!g) return true;
    const dx = g.x - c.x, dz = g.z - c.z, d = Math.hypot(dx, dz);
    if (d < 0.08 + speed * 0.02) { this.goal = null; return true; }
    const off = c.turn(heading(dx, dz), nimble, dt), v = Math.min(speed, 0.4 + d * 7) * (off > 1 ? 0.25 : off > 0.4 ? 0.7 : 1);
    c.pace += (v - c.pace) * gain(10, dt);
    // The way was clear, but whoever starts in the wrong direction swings wide. Rather turn on the spot than go through a fence.
    const x = c.x - Math.sin(c.yaw) * c.pace * dt, z = c.z - Math.cos(c.yaw) * c.pace * dt;
    if (this.creeps || this.step(s.land, x, z) || !s.land.free(c.x, c.z, 0.04)) { c.put(x, c.y, z); this.jam = 0; } else { c.pace *= 0.4; if ((this.jam += dt) > 0.7) this.giveUp(); }
    return false;
  }
  /** Can it set its feet there? Not into a wall, not over a ledge, and not off the curb onto the road. */
  private step(land: Land, x: number, z: number) { return land.free(x, z, 0.04, this.only(land)) && Math.abs(land.ground(x, z, this.floor) - this.c.lie.y) < 0.25; }
  /** What it keeps to from here. Whoever is off it already may go anywhere, to get back. */
  protected only(land: Land) { return this.on?.has(land.cls(this.c.x, this.c.z)) ? this.on : null; }
  /** No way through after all. */
  protected giveUp() { this.jam = 0; this.goal = null; }
  /** Come to a halt within a step or two. */
  protected stop(s: Scene) {
    const { c } = this, { dt } = s;
    if (!c.pace) return;
    c.pace -= c.pace * gain(18, dt);
    const x = c.x - Math.sin(c.yaw) * c.pace * dt, z = c.z - Math.cos(c.yaw) * c.pace * dt;
    if (c.pace < 0.08 || !this.step(s.land, x, z)) c.pace = 0; else c.put(x, c.y, z);
  }
  protected stand(land: Land, dt: number) { const { c } = this, y = land.foot(c, this.floor); this.floor += clamp(y - this.floor, -(1.8 + c.pace) * dt, 5 * dt); c.stand(this.floor); this.x = c.x; this.y = this.floor; this.z = c.z; }
  /** Somewhere to run to, out of (x, z)'s way if given. */
  protected spot(land: Land, near: number, far: number, on: Set<number>, r: number, x?: number, z?: number): Spot | null {
    const { c } = this;
    for (let i = 0; i < 12; i++) {
      const a = x === undefined ? Math.random() * TAU : Math.atan2(c.z - z!, c.x - x) + (Math.random() - 0.5) * (0.6 + i * 0.35), d = lerp(near, far, Math.random()), px = c.x + Math.cos(a) * d, pz = c.z + Math.sin(a) * d;
      if (land.free(px, pz, r, on) && land.clear(c.x, c.z, px, pz, r * 0.8, on)) return { x: px, y: land.ground(px, pz, this.floor), z: pz };
    }
    return null;
  }
  protected danger(s: Scene, brave: number) { const { c } = this, d = Math.hypot(s.x - c.x, Math.max(0, Math.abs(s.y - this.floor) - 2), s.z - c.z); return { d, hot: d < nerve(s, brave) || !!run_over(s, c.x, this.floor, c.z) }; }
  /** Come and go behind something. */
  protected fade(dt: number) { this.shown += ((this.hide > 0 ? 0 : 1) - this.shown) * gain(9, dt); }
  draw(d: Draw) { if (this.shown < 0.04) return; this.c.shown = this.shown; d.beast(this.c, this.kind, this.floor < -90 ? this.floor : this.c.lie.y, this.sun); }
}

/** Squirrels dash, freeze, and keep the trunk between themselves and whoever is watching. */
export class Squirrel extends Loner {
  private state: 'ground' | 'climb' | 'cling' | 'down' = 'ground';
  private tree: Tree | null = null;
  /** On the trunk: where around it, how high, and which way the nose points (0 is up). */
  private phi = 0; private h = 0; private roll = 0; private top = 0; /** Air between it and the bark while it jumps on. */ private gap = 0;
  private calm = 0; private pause = 0; private peek = 0;
  private home: Spot;
  /** Two that live on the same trees chase each other round a trunk, most of all in winter: seconds left of that, which way round, and where the first one has been. The second one runs in its tracks. */
  pal: Squirrel | null = null; private chase = 0; private leads = false; private round = 1; private turnAt = 0; private way: number[] = [];
  constructor(at: Spot, rnd: () => number) { super('squirrel', at, rnd() < 0.3 ? 1 : 0, 0.95 + 0.15 * rnd()); this.home = at; }

  update(s: Scene) {
    const { c } = this, { dt, land } = s;
    this.shine(s); this.fade(dt);
    if (this.leaving && land.unseen(c.x, c.y, c.z, 0.3)) { this.gone = true; return; }
    const { d, hot } = this.danger(s, 2.1), night = s.night || this.leaving;
    if (this.pal?.gone) this.pal = null; if (this.chase && (hot || night || !this.pal || d < 4)) this.calls();
    this.hide = Math.max(0, this.hide - dt);
    if (this.state !== 'ground') { this.trunk(s, d, night); return; }
    c.steep = false;
    if ((hot || night) && !this.bolting) this.flee(s);
    c.mind = d < 14 && !this.goal ? heading(s.x - c.x, s.z - c.z) : null;
    if (this.pause > 0) { this.pause -= dt; this.stop(s); c.mood = 'freeze'; } else if (this.goal) {
      if (this.run(s, this.bolting ? 5.2 : 3.4)) { this.stop(s); this.left = 0.4 + Math.random(); if (this.bolting && this.tree) this.mount(); this.bolting = false; } else if (!this.bolting && Math.random() < dt * 0.7) this.pause = 0.4 + Math.random() * 1.3; // half way there: a dead stop
    } else {
      this.stop(s);
      if ((this.left -= dt) < 0) {
        const r = Math.random();
        if (r < (s.cold ? 0.10 : 0.05) && d > 6 && this.dare(s)) { /* off they go */ } else if (r < 0.46) { this.goal = Math.hypot(c.x - this.home.x, c.z - this.home.z) > 11 ? this.home : this.spot(land, 1.6, 6.5, GROUND, 0.12); if (this.goal === this.home && !land.clear(c.x, c.z, this.home.x, this.home.z, 0.1)) this.goal = null; this.left = 0.5; } else if (r < 0.52) { this.tree = this.nearest(land, 9); if (this.tree) { this.goal = this.foot(s, this.tree); this.bolting = true; } } else { const m: Mood = r < 0.70 ? 'eat' : r < 0.86 ? 'dig' : r < 0.95 ? 'sit' : 'freeze'; c.mood = m; this.left = m === 'eat' ? 3 + Math.random() * 6 : 1 + Math.random() * 2.5; }
      }
    }
    c.live(dt, 1);
    this.stand(land, dt);
  }
  private bolting = false;
  /** Up the next trunk, and the other one after it. */
  private dare(s: Scene) {
    const p = this.pal; if (!p || p.state !== 'ground' || p.bolting || Math.hypot(p.c.x - this.c.x, p.c.z - this.c.z) > 11) return false;
    const t = this.nearest(s.land, 9); if (!t) return false; const K = s.land, e = (girth(t, t.y) + 0.25) / (Math.hypot(p.c.x - t.x, p.c.z - t.z) || 1); if (!K.clear(p.c.x, p.c.z, t.x + (p.c.x - t.x) * e, t.z + (p.c.z - t.z) * e, 0.06, p.only(K))) return false;
    for (const q of [this, p] as Squirrel[]) { q.tree = t; q.goal = q.foot(s, t); q.bolting = true; q.pause = 0; q.chase = 11 + 7 * Math.random(); q.leads = q === this; q.way.length = 0; }
    this.round = Math.random() < 0.5 ? 1 : -1; this.turnAt = 2; return true;
  }
  private calls() { for (const q of [this, this.pal]) if (q) { q.chase = 0; q.way.length = 0; } }
  /** Round and up and down the trunk. Gives how fast it runs, and which way its nose points. */
  private spiral(dt: number, t: Tree): [number, number] {
    const p = this.pal!, r = girth(t, t.y + this.h), phi = this.phi, h = this.h; this.chase = Math.max(0.01, this.chase - dt);
    if (this.leads) {
      if ((this.turnAt -= dt) < 0) { this.turnAt = 0.7 + 2.6 * Math.random(); if (Math.random() < 0.6) this.round = -this.round; }
      const go = Math.sin(this.chase * 1.7) > -0.8 ? 1 : 0, up = 1.0 + (this.top - 1.0) * (0.5 + 0.5 * Math.sin(this.chase * 0.9)); // a stop now and then, to look back
      this.phi += this.round * go * Math.min(5.5, 1.5 / Math.max(0.12, r)) * dt; this.h += clamp((up - this.h) * 3, -1.3, 1.3) * go * dt; this.way.push(this.phi, this.h); if (this.way.length > 120) this.way.splice(0, 2);
    } else { const W = p.way, i = Math.max(0, W.length - 2 * Math.round(0.42 / Math.max(dt, 0.008))); if (W.length > 40) { const k = gain(9, dt), a = turnBy(this.phi, W[i]) * k, b = (W[i + 1] - this.h) * k, l = Math.hypot(a * r, b), m = Math.min(1, (3.4 * dt) / (l || 1)); this.phi += a * m; this.h += b * m; } }
    const side = turnBy(phi, this.phi) * r, up = this.h - h, v = Math.hypot(side, up) / dt; if (v > 0.25) this.roll = Math.atan2(-side, up); return [v, this.roll];
  }
  protected override giveUp() { super.giveUp(); this.bolting = false; }

  /** The best tree to run to: big enough, not towards (x, z), nothing in the way, no road to cross, and with room and level ground all round the trunk. */
  private nearest(land: Land, r: number, x?: number, z?: number) {
    const { c } = this, K = land.g.world.collision, l: [number, Tree][] = [];
    for (const t of land.trees(c.x, c.z, r)) {
      if (t.h < 6 || girth(t, t.y + 1) < 0.09) continue;
      const d = Math.hypot(t.x - c.x, t.z - c.z), toward = x === undefined ? 0 : ((t.x - c.x) * (x - c.x) + (t.z - c.z) * (z! - c.z)) / (d * Math.hypot(x - c.x, z! - c.z) || 1);
      l.push([d * (1 + Math.max(0, toward) * 2.5), t]);
    }
    return l.sort((a, b) => a[0] - b[0]).find(([, t]) => { const e = girth(t, t.y) + 0.35; for (let i = 0; i < 6; i++) { const px = t.x + Math.cos(i * 1.047) * e, pz = t.z + Math.sin(i * 1.047) * e; if (!GROUND.has(land.cls(px, pz)) || K.blocked(px, pz, t.y + 0.3, t.y + 3) || Math.abs(land.ground(px, pz) - t.y) > 0.25) return false; } const l = Math.hypot(c.x - t.x, c.z - t.z), k = (e - 0.1) / l; return l < 1 || land.clear(c.x, c.z, t.x + (c.x - t.x) * k, t.z + (c.z - t.z) * k, 0.06, this.only(land)); })?.[1] ?? null;
  }
  /** Foot of the trunk, on the side it comes from, and a little round the corner from the player if there is a way. */
  private foot(s: Scene, t: Tree): Spot {
    const { c } = this, a = Math.atan2(c.z - t.z, c.x - t.x), r = girth(t, t.y) + 0.16, at = (q: number): Spot => ({ x: t.x + Math.cos(q) * r, y: t.y, z: t.z + Math.sin(q) * r }), hidden = at(a + clamp(turnBy(a, Math.atan2(t.z - s.z, t.x - s.x)), -0.9, 0.9));
    return s.land.clear(c.x, c.z, hidden.x, hidden.z, 0.06, this.only(s.land)) ? hidden : at(a);
  }
  private flee(s: Scene) {
    const { c } = this;
    this.tree = this.nearest(s.land, 16, s.x, s.z);
    this.pause = 0;
    if (this.tree) { const f = this.foot(s, this.tree), d = Math.hypot(this.tree.x - c.x, this.tree.z - c.z); this.goal = d < 1 ? { x: c.x, y: c.y, z: c.z } : f; this.bolting = true; return; }
    this.goal = this.spot(s.land, 6, 13, GROUND, 0.12, ...trouble(s, c.x, c.z)); this.bolting = !!this.goal;
  }
  private mount() {
    const { c } = this, t = this.tree!;
    this.state = 'climb'; this.phi = Math.atan2(c.z - t.z, c.x - t.x); this.h = c.y - t.y + 0.06 * c.size; this.roll = (Math.random() - 0.5) * 0.5; this.gap = Math.max(0, Math.hypot(c.x - t.x, c.z - t.z) - girth(t, t.y) + 0.004 * c.size);
    this.top = Math.min(t.h * 0.27, 2.2 + Math.random() * 1.8); this.calm = 4 + Math.random() * 6; this.left = 1; c.steep = true;
  }

  private trunk(s: Scene, d: number, night: boolean) {
    const { c } = this, { dt } = s, t = this.tree!, away = Math.atan2(t.z - s.z, t.x - s.x), near = d < 15;
    c.mind = null;
    if (near && !this.chase && (this.state !== 'climb' || this.h > 0.9)) { // round the back, as fast as they come round the front, and now and then an eye round the corner
      const k = turnBy(this.phi, away + (s.v > 1.5 || this.state !== 'cling' ? 0 : this.peek));
      this.phi += clamp(k, -1, 1) * (this.state === 'climb' ? 1.5 : Math.abs(k) > 0.25 ? 2.6 : 0.6) * dt * Math.min(1, 0.25 / girth(t, t.y + this.h) + 0.4);
    }
    let v = 0, nose = this.roll; const wild = this.chase > 0 && !!this.pal && this.pal.tree === t && this.state !== 'climb' && this.pal.state !== 'ground';
    if (this.chase > 0 && !wild && this.state !== 'climb') { this.chase -= dt; if (this.chase <= 0.02) this.chase = 0; }
    if (wild) { [v, nose] = this.spiral(dt, t); if (this.chase <= 0.01) { this.calls(); this.state = 'cling'; this.calm = 1 + 3 * Math.random(); this.left = 1; } } else if (this.state === 'climb') { v = 2.3; nose = 0.25 * Math.sin(this.h * 4); if (this.h >= this.top) this.state = 'cling'; } else if (this.state === 'cling') {
      const calm = !night && (d > 9 || s.still > 7);
      this.calm -= calm ? dt : 0;
      if ((this.left -= dt) < 0) { this.left = 1.5 + Math.random() * 4; this.peek = Math.random() < 0.55 ? (Math.random() < 0.5 ? 1.25 : -1.25) : 0; this.roll = Math.random() < 0.4 ? Math.PI * (0.8 + 0.4 * Math.random()) : (Math.random() - 0.5) * 1.6; }
      // Somebody right under the tree: up into the leaves, out of sight.
      if ((d < 2.2 && s.still < 6) || night) { this.top = t.h * 0.4; v = this.h < this.top ? 1.9 : 0; nose = 0; if (this.h > t.h * 0.33) { this.hide = 9; if (night && this.shown < 0.05) this.gone = true; } } else if (this.h > t.h * 0.3 && !this.hide) { v = -1.2; nose = Math.PI; }
      if (this.calm < 0 && !this.hide) this.state = 'down';
    } else { v = -1.5; nose = Math.PI; if (d < 5 && s.v > 1) { this.state = 'climb'; this.calm = 5; } if (t.y + this.h - s.land.ground(c.x, c.z) < 0.24 * c.size) { this.dismount(s); return; } } // the nose touches the ground
    if (!wild) this.h += v * dt;
    c.pace = Math.abs(v); c.mood = 'freeze';
    c.live(dt, this.state === 'cling' && !wild ? 0.6 : 0.2);
    // Belly to the bark: the body stands on its hind legs and turns about the line that points out of the trunk.
    this.gap = Math.max(0, this.gap - Math.min(4.5, this.gap * 14 + 0.3) * dt);
    const y = t.y + this.h, r = girth(t, y) - 0.004 * c.size + this.gap, k = gain(9, dt);
    c.p[PITCH] += (Math.PI / 2 - c.p[PITCH]) * gain(16, dt); c.p[ROLL] += turnBy(c.p[ROLL], nose) * k;
    const x = t.x + Math.cos(this.phi) * r, z = t.z + Math.sin(this.phi) * r;
    c.put(x, y - 0.06 * c.size, z); c.turn(heading(t.x - x, t.z - z), 20, dt);
    this.x = c.x; this.y = y; this.z = c.z; this.floor = -99;
  }
  /** Off the trunk head first. To face the bark upside down is the same as to face away from it with the nose to the ground, so nothing jumps. */
  private dismount(s: Scene) {
    const { c } = this, ox = Math.cos(this.phi), oz = Math.sin(this.phi), k = 0.132 * c.size;
    c.put(c.x + ox * k, c.y, c.z + oz * k, c.yaw + Math.PI);
    c.p[PITCH] = -Math.PI / 2; c.p[ROLL] = turnBy(0, c.p[ROLL] - Math.PI);
    this.state = 'ground'; c.steep = false; this.floor = c.y;
    const x = c.x + ox * 0.9, z = c.z + oz * 0.9;
    this.goal = s.land.clear(c.x, c.z, x, z, 0.1, GROUND) ? { x, y: 0, z } : null; this.left = 0.6 + Math.random();
  }
  startle(s: Scene, x: number, z: number) { if (this.state === 'ground' && Math.hypot(x - this.x, z - this.z) < 12 && !this.bolting) this.flee(s); }
}

/** A cottontail on the grass at the edge of the day: nibbles, sits stock still, and is gone. */
export class Rabbit extends Loner {
  private bolt = 0; private turns: Spot[] = [];
  constructor(at: Spot, rnd: () => number) { super('rabbit', at, 0, 0.9 + 0.2 * rnd()); }
  update(s: Scene) {
    const { c } = this, { dt, land } = s, { d, hot } = this.danger(s, 1.55), wary = d < nerve(s, 3.1);
    this.shine(s);
    if (this.leaving && land.unseen(c.x, c.y, c.z, 0.35)) { this.gone = true; return; }
    c.mind = null;
    if (hot && this.bolt <= 0) this.off(s);
    this.bolt -= dt;
    if (this.goal) { if (this.run(s, this.bolt > 0 ? 7 : 1.1, this.bolt > 0 ? 13 : 5)) { this.goal = this.turns.shift() ?? null; if (!this.goal) { this.bolt = 0; c.mood = 'look'; this.left = 2 + Math.random() * 3; } } } else {
      this.stop(s);
      if (wary) { c.mood = 'freeze'; c.mind = heading(s.x - c.x, s.z - c.z); this.left = Math.max(this.left, 0.8); } else if ((this.left -= dt) < 0) {
        const r = Math.random();
        if (r < 0.3) { this.goal = this.spot(land, 0.4, 1.8, SOFT, 0.18); this.left = 0.5; } else { c.mood = r < 0.85 ? 'low' : 'look'; this.left = 3 + Math.random() * 7; }
      }
    }
    c.live(dt, 0);
    this.stand(land, dt);
  }
  /** Zigzag, three times out of reach. */
  private off(s: Scene) {
    const { c } = this, [fx, fz] = trouble(s, c.x, c.z), a = Math.atan2(c.z - fz, c.x - fx), P: Spot[] = [];
    let x = c.x, z = c.z;
    for (let i = 0, side = Math.random() < 0.5 ? 1 : -1; i < 4; i++, side = -side) for (let k = 0; k < 8; k++) {
      const q = a + side * 0.55 + (Math.random() - 0.5) * (0.3 + k * 0.4), l = 4 + Math.random() * 3.5, px = x + Math.cos(q) * l, pz = z + Math.sin(q) * l;
      if (s.land.free(px, pz, 0.2) && s.land.clear(x, z, px, pz, 0.15)) { P.push({ x: px, y: 0, z: pz }); x = px; z = pz; break; }
    }
    this.turns = P; this.goal = this.turns.shift() ?? null; this.bolt = this.goal ? 4 : 1;
  }
  startle(s: Scene, x: number, z: number) { if (Math.hypot(x - this.x, z - this.z) < 16 && this.bolt <= 0) this.off(s); }
}

/** A rat: out from under a cart, a dash to the next one, and back into the dark when somebody comes. */
export class Rat extends Loner {
  private dens: { x: number; y: number; z: number; /** The place in front of it. */ out: Spot }[];
  /** Seconds left under a cart, and whether it is on the way there. */
  private away = 0; private fled = false;
  private den: Rat['dens'][number] | null = null;
  constructor(carts: Cart[], land: Land, rnd: () => number) {
    const D = carts.map((c) => { const fx = Math.cos(c.a), fz = -Math.sin(c.a), x = c.x + fx * 0.62, z = c.z + fz * 0.62; return { x: c.x + fx * 0.05, y: c.y, z: c.z + fz * 0.05, out: { x, y: land.ground(x, z), z } }; }), at = D[Math.floor(rnd() * D.length)];
    super('rat', at.out, 0, 0.85 + 0.35 * rnd());
    this.creeps = true;
    this.dens = D; this.left = rnd() * 3;
    if (rnd() < 0.4) { this.away = rnd() * 12; this.shown = 0; this.c.put(at.x, at.y, at.z); }
  }
  update(s: Scene) {
    const { c } = this, { dt, land } = s, { d, hot } = this.danger(s, 2.3);
    this.shine(s); this.fade(dt);
    if (this.leaving && (this.shown < 0.05 || land.unseen(c.x, c.y, c.z, 0.2))) { this.gone = true; return; }
    if (this.away > 0) { // under a cart
      this.hide = 1; this.stop(s); c.live(dt); this.stand(land, dt);
      if (d > 7.5 && !this.leaving) this.away -= dt;
      if (this.away <= 0) { const n = this.dens.filter((q) => Math.hypot(q.x - s.x, q.z - s.z) > 7); if (!n.length) { this.away = 2; return; } const q = n[Math.floor(Math.random() * n.length)]; c.put(q.x, q.y, q.z, heading(q.out.x - q.x, q.out.z - q.z)); this.floor = q.y; this.hide = 0; this.goal = q.out; }
      return;
    }
    this.hide = 0;
    if ((hot || this.leaving) && !this.fled) { this.fled = true; this.den = this.refuge(s.x, s.z); this.goal = this.den.out; if (d < 9) s.voices.squeak(c.x, c.z); }
    if (this.goal) {
      if (this.run(s, this.fled ? 3.8 : 1.7, 12)) {
        if (!this.fled) { this.stop(s); this.left = 0.5 + Math.random() * 2.5; c.mood = Math.random() < 0.7 ? 'low' : 'look'; } else if (this.den && Math.hypot(this.den.x - c.x, this.den.z - c.z) > 0.2) this.goal = this.den; else { this.fled = false; this.away = 7 + Math.random() * 12; }
      }
    } else {
      this.stop(s);
      if ((this.left -= dt) < 0) {
        const r = Math.random();
        // Along the row, a little way into the open, or back under for a while.
        if (r < 0.5) this.goal = this.dens[Math.floor(Math.random() * this.dens.length)].out; else if (r < 0.85) { const p = this.spot(land, 0.5, 2.6, GROUND, 0.1); this.goal = p && this.dens.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 4) ? p : null; } else { this.fled = true; this.den = this.refuge(s.x, s.z); this.goal = this.den.out; }
        this.left = 0.8;
      }
    }
    c.live(dt, 0);
    this.stand(land, dt);
  }
  /** The nearest cart, but rather one on the far side from (x, z). */
  private refuge(x: number, z: number) { const { c } = this, far = (q: { x: number; z: number }) => Math.hypot(q.x - c.x, q.z - c.z) - 0.6 * Math.hypot(q.x - x, q.z - z); return this.dens.reduce((a, b) => (far(b) < far(a) ? b : a)); }
  startle(_s: Scene, x: number, z: number) { if (Math.hypot(x - this.x, z - this.z) < 18 && !this.away && !this.fled) { this.fled = true; this.den = this.refuge(x, z); this.goal = this.den.out; } }
}

/** A cat of the alleys and front yards. It sleeps in the sun with a wall at its back, sits and watches, walks a few steps, and is off when somebody runs. Whoever stands still for long enough may get a visit. */
export class Cat extends Loner {
  private bolt = 0; private tame: boolean; private near = 0;
  constructor(at: Spot, rnd: () => number) { super('cat', at, 1 + Math.floor(rnd() * 4), 0.92 + 0.16 * rnd()); this.tame = rnd() < 0.6; this.c.paw = rnd() < 0.5 ? 1 : -1; this.left = rnd() * 4; this.nap = rnd() < 0.5; }
  private nap: boolean;
  update(s: Scene) {
    const { c } = this, { dt, land } = s, { d, hot } = this.danger(s, this.tame && s.v < 2 ? 0.45 : 1.1), low = c.body.down > 0.25;
    this.shine(s);
    if (this.leaving && land.unseen(c.x, c.y, c.z, 0.4)) { this.gone = true; return; }
    this.bolt -= dt; c.mind = null; c.up = 0; c.also = null;
    if (hot && this.bolt <= 0) { this.goal = this.spot(land, 6, 13, GROUND, 0.2, ...trouble(s, c.x, c.z)) ?? this.spot(land, 3, 7, GROUND, 0.15, ...trouble(s, c.x, c.z)); this.bolt = this.goal ? 5 : 1; this.near = 0; this.nap = false; }
    if (this.goal) {
      if (low) { c.pace = 0; c.mood = 'stand'; } else { // up on its feet first
        if (this.near && (s.v > 1.5 || d < 0.95)) this.goal = null; else if (this.run(s, this.bolt > 0 ? 4.6 : 0.55, this.bolt > 0 ? 8 : 3)) { this.left = 3 + 6 * Math.random(); c.mood = 'sit'; this.bolt = Math.min(this.bolt, 0); }
        if (this.near) c.also = { tail: 1.15, curl: -0.1 }; // straight up: glad to see somebody
      }
    } else {
      this.stop(s);
      if (this.near && (this.near -= dt) > 0 && d < 3) { c.mood = 'sit'; c.mind = heading(s.x - c.x, s.z - c.z); c.up = 0.45; } else if (this.tame && s.still > 5 && d > 1.2 && d < 6 && !this.near && !s.night) {
        const a = Math.atan2(c.z - s.z, c.x - s.x), x = s.x + Math.cos(a) * 0.9, z = s.z + Math.sin(a) * 0.9; this.near = -40; if (land.clear(c.x, c.z, x, z, 0.12, this.only(land))) { this.goal = { x, y: 0, z }; this.near = 14; this.nap = false; }
      } else {
        if (this.near < 0) this.near = Math.min(0, this.near + dt); const awake = c.mood !== 'side' && c.mood !== 'curl' && c.mood !== 'sleep'; if (awake && d < 9) c.mind = heading(s.x - c.x, s.z - c.z);
        if ((this.left -= dt) < 0) {
          const r = Math.random(), warm = !s.cold && (this.sun > 0 || s.night);
          if (this.nap && s.sun > 0) { c.mood = warm ? (r < 0.5 ? 'side' : r < 0.75 ? 'curl' : 'lie') : r < 0.6 ? 'curl' : 'sleep'; this.left = 25 + 50 * Math.random(); this.nap = Math.random() < 0.6; } else if (r < 0.35) { this.goal = this.spot(land, 1.2, 5, GROUND, 0.18); this.left = 1; } else { c.mood = r < 0.7 ? 'sit' : r < 0.8 ? 'scratch' : r < 0.92 ? 'lie' : 'look'; this.left = c.mood === 'scratch' ? 2.5 : 6 + 14 * Math.random(); this.nap = Math.random() < 0.3; }
        }
      }
    }
    c.live(dt, 0);
    this.stand(land, dt);
  }
  startle(s: Scene, x: number, z: number) { if (Math.hypot(x - this.x, z - this.z) < 14 && this.bolt <= 0) { this.goal = this.spot(s.land, 6, 13, GROUND, 0.2, x, z); this.bolt = this.goal ? 5 : 1; this.near = 0; this.nap = false; } }
}

/** A coyote on its rounds. It crosses somewhere ahead, stops for a long look, and trots off. */
export class Coyote extends Loner {
  protected override on = null;
  private state: 'trot' | 'look' | 'off' = 'trot';
  private yaw = 0; private eyed = 0; private stuck = 0; private side: number;
  constructor(at: Spot, to: { x: number; z: number }, rnd: () => number) { super('coyote', at, 0, 0.95 + 0.1 * rnd()); this.side = rnd() < 0.5 ? 1 : -1; this.yaw = heading(to.x - at.x, to.z - at.z); this.c.p[3] = this.yaw; }
  update(s: Scene) {
    const { c } = this, { dt, land } = s, dx = s.x - c.x, dz = s.z - c.z, d = Math.hypot(dx, dz), seen = d < 62 && !land.unseen(c.x, c.y + 0.4, c.z, 0.55);
    this.shine(s); this.fade(dt);
    if (((this.leaving || (this.state === 'off' && d > 60) || this.age > 90) && !seen) || this.shown < 0.05) { this.gone = true; return; }
    c.mind = d < 70 && this.state !== 'off' ? heading(dx, dz) : null;
    if (this.state === 'trot') { this.eyed = seen && Math.abs(turnBy(land.g.stage.camera.rotation.y, heading(-dx, -dz))) < 0.6 ? this.eyed + dt : 0; if ((this.eyed > 1 && d < 25) || d < 17 || this.age > 45) { this.state = 'look'; this.left = 3 + Math.random() * 2; this.goal = null; } }
    if (this.state !== 'off' && (d < nerve(s, 5) || run_over(s, c.x, c.y, c.z) || this.leaving)) { this.state = 'off'; this.goal = null; }
    if (this.state === 'look') { this.stop(s); c.mood = 'look'; c.turn(heading(dx, dz) + this.side * 0.9, 2, dt); if ((this.left -= dt) < 0) { this.state = 'off'; this.goal = null; } } else {
      if (!this.goal) {
        if (this.state === 'off') this.yaw = heading(-dx, -dz) + this.side * 0.4; else { // in a wide arc round whoever is out here, to where they are looking
          const to = turnBy(heading(-dx, -dz), land.g.stage.camera.rotation.y + this.side * 0.3), away = clamp((20 - d) / 12, -1, 1);
          if (Math.abs(to) < 0.2) this.side = -this.side;
          this.yaw = heading(-dx, -dz) + Math.sign(to) * (Math.PI / 2 - away);
        }
        this.goal = this.way(land);
      }
      if (this.goal) { this.stuck = 0; this.run(s, this.state === 'off' ? (d < 18 ? 7.5 : 3.8) : 3.4, 3.4); } else { this.stop(s); this.stuck += dt; if (this.stuck > 4) this.hide = 1; } // no way out from here: it is not there any more
    }
    c.live(dt, 0);
    this.stand(land, dt);
  }
  /** Next stretch, as close to the wanted direction as the ground allows. */
  private way(land: Land): Spot | null {
    const { c } = this;
    for (let i = 0; i < 13; i++) {
      const a = this.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.42 + (Math.random() - 0.5) * 0.3;
      for (const l of [11, 5]) { const x = c.x - Math.sin(a) * l, z = c.z - Math.cos(a) * l; if (land.free(x, z, 0.4) && land.clear(c.x, c.z, x, z, 0.3)) return { x, y: 0, z }; }
    }
    return null;
  }
  startle() { if (this.state !== 'off') { this.state = 'off'; this.goal = null; } }
}
