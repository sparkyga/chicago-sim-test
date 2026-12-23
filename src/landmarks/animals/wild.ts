import { Band, nerve, run_over, type Draw, type Scene } from './band';
import { FRAMES, LOOKS, type KindId } from './kinds';
import { HARD, SOFT, type Land, type Spot, type Tree } from './land';
import { clamp, Critter, gain, heading, lerp, sat, TAU, turnBy, type Mood } from './moves';
import { PITCH, ROLL } from './skin';

const GROUND = new Set([...HARD, ...SOFT, 14, 24]);
/** Thickness of a trunk at a height, as the trees are drawn. */
const girth = (t: Tree, y: number) => t.r * (0.062 - 0.0453 * ((y - t.y) / t.h + 0.03)) * 0.94;

/** One four-legged animal on its own feet: runs from place to place and keeps its feet on the ground. */
abstract class Loner extends Band {
  readonly c: Critter;
  protected goal: Spot | null = null;
  protected left = 1 + Math.random() * 3;
  protected floor: number;
  /** Shrinks into a hole, a hedge or the leaves, and comes out again. */
  protected shown = 1; protected hide = 0;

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
    c.put(c.x - Math.sin(c.yaw) * c.pace * dt, c.y, c.z - Math.cos(c.yaw) * c.pace * dt);
    return false;
  }
  protected stop(dt: number) { this.c.pace -= this.c.pace * gain(14, dt); if (this.c.pace < 0.02) this.c.pace = 0; }
  protected stand(land: Land, dt: number) { const { c } = this, y = c.pace > 0.02 ? land.ground(c.x, c.z, this.floor) : this.floor; this.floor += clamp(y - this.floor, -5 * dt, 5 * dt); c.put(c.x, this.floor + c.hop, c.z); this.x = c.x; this.y = this.floor; this.z = c.z; }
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
  draw(d: Draw) { if (this.shown < 0.04) return; const p = this.c.p, k = p[6]; p[6] = this.c.size * this.shown; d.beast(this.c, this.kind, this.floor, this.sun); p[6] = k; }
}

/** Squirrels dash, freeze, and keep the trunk between themselves and whoever is watching. */
export class Squirrel extends Loner {
  private state: 'ground' | 'climb' | 'cling' | 'down' = 'ground';
  private tree: Tree | null = null;
  /** On the trunk: where around it, how high, and which way the nose points (0 is up). */
  private phi = 0; private h = 0; private roll = 0; private top = 0;
  private calm = 0; private pause = 0;
  private home: Spot;
  constructor(at: Spot, rnd: () => number) { super('squirrel', at, rnd() < 0.3 ? 1 : 0, 0.95 + 0.15 * rnd()); this.home = at; }

  update(s: Scene) {
    const { c } = this, { dt, land } = s;
    this.shine(s); this.fade(dt);
    if (this.leaving && land.unseen(c.x, c.y, c.z, 0.3)) { this.gone = true; return; }
    const { d, hot } = this.danger(s, 2.1), night = s.night || this.leaving;
    this.hide = Math.max(0, this.hide - dt);
    if (this.state !== 'ground') { this.trunk(s, d, night); return; }
    c.steep = false;
    if ((hot || night) && !this.bolting) this.flee(s);
    c.mind = d < 14 && !this.goal ? heading(s.x - c.x, s.z - c.z) : null;
    if (this.pause > 0) { this.pause -= dt; this.stop(dt); c.mood = 'freeze'; } else if (this.goal) {
      if (this.run(s, this.bolting ? 5.2 : 3.4)) { this.stop(dt); this.left = 0.4 + Math.random(); if (this.bolting && this.tree) this.mount(); this.bolting = false; } else if (!this.bolting && Math.random() < dt * 0.7) this.pause = 0.4 + Math.random() * 1.3; // half way there: a dead stop
    } else {
      this.stop(dt);
      if ((this.left -= dt) < 0) {
        const r = Math.random();
        if (r < 0.46) { this.goal = Math.hypot(c.x - this.home.x, c.z - this.home.z) > 11 ? this.home : this.spot(land, 1.6, 6.5, GROUND, 0.12); if (this.goal === this.home && !land.clear(c.x, c.z, this.home.x, this.home.z, 0.1)) this.goal = null; this.left = 0.5; } else if (r < 0.52) { this.tree = this.nearest(land, 9); if (this.tree) { this.goal = this.foot(s, this.tree); this.bolting = true; } } else { const m: Mood = r < 0.70 ? 'eat' : r < 0.86 ? 'dig' : r < 0.95 ? 'sit' : 'freeze'; c.mood = m; this.left = m === 'eat' ? 3 + Math.random() * 6 : 1 + Math.random() * 2.5; }
      }
    }
    c.pose(dt, 0.35);
    this.stand(land, dt);
  }
  private bolting = false;

  private nearest(land: Land, r: number, x?: number, z?: number) {
    const { c } = this;
    let best: Tree | null = null, bs = 1e9;
    for (const t of land.trees(c.x, c.z, r)) {
      if (t.h < 6 || girth(t, t.y + 1) < 0.09) continue;
      const d = Math.hypot(t.x - c.x, t.z - c.z), toward = x === undefined ? 0 : ((t.x - c.x) * (x - c.x) + (t.z - c.z) * (z! - c.z)) / (d * Math.hypot(x - c.x, z! - c.z) || 1), score = d * (1 + Math.max(0, toward) * 2.5);
      if (score < bs) { bs = score; best = t; }
    }
    return best;
  }
  /** Foot of the trunk, on the side away from the player. */
  private foot(s: Scene, t: Tree): Spot { const a = Math.atan2(t.z - s.z, t.x - s.x), r = girth(t, t.y) + 0.16; return { x: t.x + Math.cos(a) * r, y: t.y, z: t.z + Math.sin(a) * r }; }
  private flee(s: Scene) {
    const { c } = this;
    this.tree = this.nearest(s.land, 16, s.x, s.z);
    this.pause = 0;
    if (this.tree) { const f = this.foot(s, this.tree), d = Math.hypot(this.tree.x - c.x, this.tree.z - c.z); this.goal = d < 1 ? { x: c.x, y: c.y, z: c.z } : f; this.bolting = true; return; }
    this.goal = this.spot(s.land, 6, 13, GROUND, 0.12, s.x, s.z); this.bolting = !!this.goal;
  }
  private mount() {
    const { c } = this, t = this.tree!;
    this.state = 'climb'; this.phi = Math.atan2(c.z - t.z, c.x - t.x); this.h = 0.05; this.roll = (Math.random() - 0.5) * 0.5;
    this.top = Math.min(t.h * 0.27, 2.2 + Math.random() * 1.8); this.calm = 4 + Math.random() * 6; this.left = 1; c.steep = true;
  }

  private trunk(s: Scene, d: number, night: boolean) {
    const { c } = this, { dt } = s, t = this.tree!, away = Math.atan2(t.z - s.z, t.x - s.x), near = d < 15;
    c.mind = null;
    if (near) { // round the back, as fast as they come round the front
      const k = turnBy(this.phi, away), w = clamp(k, -1, 1) * (Math.abs(k) > 0.25 ? 2.6 : 0.6) * dt * Math.min(1, 0.25 / girth(t, t.y + this.h) + 0.4);
      this.phi += w;
    }
    let v = 0, nose = this.roll;
    if (this.state === 'climb') { v = 2.3; nose = 0.25 * Math.sin(this.h * 4); if (this.h >= this.top) this.state = 'cling'; } else if (this.state === 'cling') {
      const calm = !night && (d > 9 || s.still > 7);
      this.calm -= calm ? dt : 0;
      if ((this.left -= dt) < 0) { this.left = 1.5 + Math.random() * 4; this.roll = Math.random() < 0.4 ? Math.PI * (0.8 + 0.4 * Math.random()) : (Math.random() - 0.5) * 1.6; }
      // Somebody right under the tree: up into the leaves, out of sight.
      if ((d < 2.2 && s.still < 6) || night) { this.top = t.h * 0.4; v = this.h < this.top ? 1.9 : 0; nose = 0; if (this.h > t.h * 0.33) { this.hide = 9; if (night && this.shown < 0.05) this.gone = true; } } else if (this.h > t.h * 0.3 && !this.hide) { v = -1.2; nose = Math.PI; }
      if (this.calm < 0 && !this.hide) this.state = 'down';
    } else { v = -1.5; nose = Math.PI; if (d < 5 && s.v > 1) { this.state = 'climb'; this.calm = 5; } if (this.h < 0.12) { this.state = 'ground'; c.steep = false; this.floor = s.land.ground(c.x, c.z); c.p[PITCH] = 0; c.p[ROLL] = 0; c.turn(this.phi * -1 + Math.PI / 2 + Math.PI, 99, 1); this.goal = null; this.left = 0.6 + Math.random(); c.pace = 0; return; } }
    this.h = Math.max(0.03, this.h + v * dt);
    c.pace = Math.abs(v); c.mood = 'freeze';
    c.pose(dt, this.state === 'cling' ? 0.5 : 0.1);
    // Belly to the bark: the body stands on its hind legs and turns about the line that points out of the trunk.
    const y = t.y + this.h, r = girth(t, y) + 0.012 * c.size, k = gain(9, dt);
    c.p[PITCH] += (Math.PI / 2 - c.p[PITCH]) * gain(16, dt); c.p[ROLL] += turnBy(c.p[ROLL], nose) * k;
    const x = t.x + Math.cos(this.phi) * r, z = t.z + Math.sin(this.phi) * r;
    c.put(x, y - 0.06 * c.size, z, heading(t.x - x, t.z - z));
    this.x = c.x; this.y = y; this.z = c.z; this.floor = -99;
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
      this.stop(dt);
      if (wary) { c.mood = 'freeze'; c.mind = heading(s.x - c.x, s.z - c.z); this.left = Math.max(this.left, 0.8); } else if ((this.left -= dt) < 0) {
        const r = Math.random();
        if (r < 0.3) { this.goal = this.spot(land, 0.4, 1.8, SOFT, 0.18); this.left = 0.5; } else { c.mood = r < 0.85 ? 'low' : 'look'; this.left = 3 + Math.random() * 7; }
      }
    }
    c.pose(dt, 0);
    this.stand(land, dt);
  }
  /** Zigzag, three times out of reach. */
  private off(s: Scene) {
    const { c } = this, a = Math.atan2(c.z - s.z, c.x - s.x), P: Spot[] = [];
    let x = c.x, z = c.z;
    for (let i = 0, side = Math.random() < 0.5 ? 1 : -1; i < 4; i++, side = -side) for (let k = 0; k < 8; k++) {
      const q = a + side * 0.55 + (Math.random() - 0.5) * (0.3 + k * 0.4), l = 4 + Math.random() * 3.5, px = x + Math.cos(q) * l, pz = z + Math.sin(q) * l;
      if (s.land.free(px, pz, 0.2) && s.land.clear(x, z, px, pz, 0.15)) { P.push({ x: px, y: 0, z: pz }); x = px; z = pz; break; }
    }
    this.turns = P; this.goal = this.turns.shift() ?? null; this.bolt = this.goal ? 4 : 1;
  }
  startle(s: Scene, x: number, z: number) { if (Math.hypot(x - this.x, z - this.z) < 16 && this.bolt <= 0) this.off(s); }
}

/** A rat: from cover to cover along the wall, and into the wall when somebody comes. `holes` are places at the foot of walls and bins. */
export class Rat extends Loner {
  private away = 0;
  constructor(at: Spot, private holes: Spot[], rnd: () => number) { super('rat', at, 0, 0.85 + 0.35 * rnd()); this.left = rnd() * 6; }
  update(s: Scene) {
    const { c } = this, { dt, land } = s, { d, hot } = this.danger(s, 2.3);
    this.shine(s); this.fade(dt);
    if (this.leaving && (this.shown < 0.05 || land.unseen(c.x, c.y, c.z, 0.2))) { this.gone = true; return; }
    if (this.away > 0) { // in the hole
      this.hide = 1; this.stop(dt); c.pose(dt); this.stand(land, dt);
      if (d > 7.5 && !this.leaving) this.away -= dt;
      if (this.away <= 0) { const h = this.holes[Math.floor(Math.random() * this.holes.length)]; if (Math.hypot(h.x - s.x, h.z - s.z) > 7) { c.put(h.x, h.y, h.z); this.floor = h.y; this.hide = 0; this.left = 0.8; c.mood = 'low'; } else this.away = 2; }
      return;
    }
    this.hide = 0;
    if ((hot || this.leaving) && !this.fled) { this.fled = true; this.goal = this.hole(land, s.x, s.z); if (d < 9) s.voices.squeak(c.x, c.z); }
    if (this.goal) { if (this.run(s, this.fled ? 3.6 : 1.7, 12)) { this.stop(dt); if (this.fled) { this.fled = false; this.away = 7 + Math.random() * 12; } this.left = 0.5 + Math.random() * 2; c.mood = Math.random() < 0.7 ? 'low' : 'look'; } } else {
      if (this.fled) { this.fled = false; this.away = 6; return; }
      this.stop(dt);
      if ((this.left -= dt) < 0) { const h = this.holes.filter((q) => Math.hypot(q.x - c.x, q.z - c.z) > 0.6); this.goal = h.length ? h[Math.floor(Math.random() * h.length)] : null; if (this.goal && !land.clear(c.x, c.z, this.goal.x, this.goal.z, 0.05)) this.goal = this.spot(land, 0.6, 2.5, GROUND, 0.1); this.left = 1; }
    }
    c.pose(dt, 0);
    this.stand(land, dt);
  }
  private fled = false;
  private hole(land: Land, x: number, z: number) {
    const { c } = this;
    return this.holes.filter((h) => land.clear(c.x, c.z, h.x, h.z, 0.05)).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(a.x - x, a.z - z) * 0.7 - Math.hypot(b.x - c.x, b.z - c.z) + Math.hypot(b.x - x, b.z - z) * 0.7)[0] ?? this.spot(land, 2, 5, GROUND, 0.1, x, z);
  }
  startle(_s: Scene, x: number, z: number) { if (Math.hypot(x - this.x, z - this.z) < 18 && !this.away) { this.fled = true; this.goal ??= this.holes[0]; } }
}

/** A coyote on its rounds. It has seen you long before. */
export class Coyote extends Loner {
  private state: 'trot' | 'look' | 'off' = 'trot';
  private yaw = Math.random() * TAU; private eyed = 0; private stuck = 0;
  constructor(at: Spot, to: { x: number; z: number }, rnd: () => number) { super('coyote', at, 0, 0.95 + 0.1 * rnd()); this.yaw = heading(to.x - at.x, to.z - at.z) + (rnd() < 0.5 ? 1.1 : -1.1); this.c.p[3] = this.yaw; }
  update(s: Scene) {
    const { c } = this, { dt, land } = s, dx = s.x - c.x, dz = s.z - c.z, d = Math.hypot(dx, dz);
    this.shine(s);
    this.eyed += dt;
    if (d > 60 && this.state === 'off' && land.unseen(c.x, c.y, c.z, 0.55)) { this.gone = true; return; }
    if (this.leaving && land.unseen(c.x, c.y, c.z, 0.7)) { this.gone = true; return; }
    c.mind = d < 70 ? heading(dx, dz) : null;
    if (this.state === 'trot' && (d < 34 || (d < 60 && this.eyed > 9))) { this.state = 'look'; this.left = 2.6 + Math.random() * 1.6; this.goal = null; }
    if (this.state !== 'off' && (d < nerve(s, 5) || run_over(s, c.x, c.y, c.z))) { this.state = 'off'; this.goal = null; }
    if (this.state === 'look') { this.stop(dt); c.mood = 'look'; if ((this.left -= dt) < 0) { this.state = 'off'; this.goal = null; } } else {
      if (this.state === 'off') this.yaw = heading(-dx, -dz);
      if (!this.goal) this.goal = this.way(land);
      if (this.goal) { this.stuck = 0; if (this.run(s, this.state === 'off' ? (d < 18 ? 7.5 : 3.6) : 2.5, 3.4)) this.goal = this.way(land); } else { this.stop(dt); this.stuck += dt; this.yaw += dt * 2; if (this.stuck > 5 && land.unseen(c.x, c.y, c.z, 0.5)) this.gone = true; }
    }
    c.pose(dt, 0);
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
void sat;
