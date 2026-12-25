import { Band, dodge, launch, member, nerve, potter, run_over, scatter, settle, trouble, wave, type Draw, type Habits, type Member, type Scene } from './band';
import { circuit, flutter, spread } from './flight';
import { BUILDS, LOOKS } from './kinds';
import { SOFT, type Land, type Spot } from './land';
import { Bird, clamp, gain, heading, TAU } from './moves';

/** Canada geese, on a lawn or afloat. They were here first. */
export class Geese extends Band {
  readonly all: Member[] = [];
  private habits: Habits;
  private floor = new Map<Member, number>();
  private guard = 0; private shift = 9;
  private foe: Member | null = null; private anger = 0; private bored = 0;
  /** How often the visitor has been told off without going away. Every time it takes longer until the next. */
  private rounds = 0;
  private stride = 0; private move = 40 + Math.random() * 60; private shove = 0;

  /** On a lawn: by day, and when it is cold. Then most of them sit down with their breast to the wind, and some stand on one leg. */
  private static readonly DAY: Habits['acts'] = [['peck', 9, 4, 13], ['stand', 2, 2, 5], ['preen', 1, 4, 9], ['alert', 0.8, 2, 4], ['sit', 0.8, 9, 20]];
  private static readonly COLD: Habits['acts'] = [['peck', 4, 4, 11], ['sit', 5, 14, 40], ['one', 1.6, 8, 20], ['preen', 0.7, 4, 9], ['alert', 0.5, 2, 4]];
  constructor(land: Land, spots: Spot[], n: number, rnd: () => number, readonly wet: boolean) {
    super('goose');
    this.habits = wet
      ? { spots, all: this.all, acts: [['stand', 6, 3, 9], ['preen', 1, 4, 9], ['dabble', 1.2, 2, 4]], roam: 0.5, gap: 0.9, far: 9, path: (a, b, c, d) => land.swim(a, b, c, d, 0.8) }
      : { spots, all: this.all, acts: Geese.DAY, roam: 0.34, gap: 0.95, far: 4.5, path: (a, b, c, d) => land.clear(a, b, c, d, 0.3) };
    for (let i = 0; i < Math.min(n, spots.length); i++) { const m = member(new Bird(BUILDS.goose, LOOKS.goose, 0.92 + 0.14 * rnd()), spots[i]); m.bird.afloat = wet; this.all.push(m); }
    this.middle();
  }
  private middle() { let x = 0, y = 0, z = 0; const n = this.all.length || 1; for (const m of this.all) { x += m.bird.x; y += m.bird.y; z += m.bird.z; } this.x = x / n; this.y = y / n; this.z = z / n; }
  seen() { return this.all.map((m) => m.bird); }
  get flying() { return this.all.some((m) => m.trip); }

  update(s: Scene) {
    const { all, habits: h } = this, { dt, land } = s;
    this.shine(s); this.middle(); if (!this.wet) { h.acts = s.cold ? Geese.COLD : Geese.DAY; const v = Math.hypot(...s.wind); h.face = s.cold && v > 2.5 ? heading(-s.wind[0], -s.wind[1]) + 0.25 * Math.sin(this.x) : null; h.roam = s.cold ? 0.2 : 0.34; }
    if (this.leaving && all.every((m) => land.unseen(m.bird.x, m.bird.y, m.bird.z, 0.8))) { this.gone = true; return; }
    const close = Math.hypot(s.x - this.x, s.z - this.z) < 30 + s.v * 1.5 && Math.abs(s.y - this.y) < 4;
    if ((this.shift -= dt) < 0) { this.shift = 9 + Math.random() * 14; this.guard = Math.floor(Math.random() * all.length); }
    this.wander(s, close);
    // Whoever is nearest deals with the visitor.
    let near: Member | null = null, nd = 1e9;
    if (close) for (const m of all) if (!m.trip) { const d = Math.hypot(s.x - m.bird.x, s.z - m.bird.z); if (d < nd) { nd = d; near = m; } }
    this.bored = Math.max(0, this.bored - dt); this.shove = Math.max(0, this.shove - dt * 0.5);
    if (nd > 12) this.rounds = 0;
    if (this.foe && (nd > 5.2 || this.anger < 0 || s.rides)) { if (this.anger < 0) this.bored = Math.min(90, 7 * 2.6 ** this.rounds++); this.foe.bird.act = 'stand'; this.foe.left = 1; this.foe = null; }
    if (!this.foe && near && nd < 3.4 && !this.bored && !s.rides) { this.foe = near; this.anger = 7; this.stride = 0.9; near.goal = null; s.voices.hiss(near.bird.x, near.bird.z); if (all.length > 1) s.voices.honk(this.x, this.z); }
    // People on the paths get out of nobody's way either, so somebody has to.
    if (!this.wet) for (const f of s.folk) { const ex = f.p.x - this.x, ez = f.p.z - this.z; if (ex * ex + ez * ez < 120) for (const m of all) if (!m.trip && !m.haste && Math.hypot(f.p.x - m.bird.x, f.p.z - m.bird.z) < 1.3) dodge(m, f.p.x, f.p.z, h); }
    all.forEach((m, i) => {
      const b = m.bird, dx = s.x - b.x, dz = s.z - b.z, d = Math.hypot(dx, dz);
      if (m.trip) { m.trip.step(b, dt, 0); if (m.trip.done) { m.trip = null; b.afloat = this.wet; b.act = 'alert'; m.left = 2; this.floor.set(m, m.at.y); if (this.wet) { s.splash(b.x, m.at.y, b.z, 0.5); s.voices.splash(b.x, b.z); } } return; }
      const car = s.rides && close && d < 2.6 + s.r + s.v * 1.1 && (s.v > 2 || d < 1.2 + s.r) && dx * s.vx + dz * s.vz < 1, hit = run_over(s, b.x, b.y, b.z);
      if (car || hit) { const [x, z] = hit ? [hit.x, hit.z] : trouble(s, b.x, b.z); this.aside(m, s, x, z); if (m.trip) return; }
      if (m === this.foe) {
        // Neck out, a hiss, one step at a time.
        this.anger -= d < 1.7 ? dt * 0.5 : dt;
        b.act = 'hiss';
        b.turn(heading(dx, dz), 3.2, dt);
        this.stride -= dt;
        if (this.stride < -1.1) { this.stride = 0.75; if (Math.random() < 0.6) s.voices.hiss(b.x, b.z); }
        const go = this.stride > 0 && d > 1.35 && !this.wet ? 0.62 : 0, x = b.x - Math.sin(b.yaw) * go * dt, z = b.z - Math.cos(b.yaw) * go * dt;
        b.pace += ((go && land.free(x, z, 0.25) ? go : 0) - b.pace) * gain(10, dt);
        if (b.pace > 0.02 && land.free(x, z, 0.25)) b.put(b.x - Math.sin(b.yaw) * b.pace * dt, b.y, b.z - Math.cos(b.yaw) * b.pace * dt);
        b.ground(dt, heading(dx, dz));
      } else {
        const watch = close && d < 8;
        if (s.night && !watch) { b.act = i === this.guard ? 'alert' : 'sleep'; b.pace = 0; m.goal = null; } else if (watch || (i === this.guard && !m.goal)) { if (b.act === 'sleep' || b.act === 'peck' || b.act === 'dabble' || i === this.guard) { b.act = 'alert'; m.left = Math.max(m.left, 1.5); } if (!m.goal || watch) { m.goal = m.haste ? m.goal : null; b.pace -= b.pace * gain(8, dt); } if (m.haste) potter(m, s, h); } else potter(m, s, h);
        b.ground(dt, watch ? heading(dx, dz) : null);
      }
      if (this.wet) wave(b, s);
      this.floor.set(m, settle(b, land, this.floor.get(m) ?? m.at.y, dt));
    });
  }

  /** The whole group grazes its way to the next patch of grass. */
  private wander(s: Scene, close: boolean) {
    if (close || s.night || (this.move -= s.dt) > 0) return;
    this.move = 3;
    const a = Math.random() * TAU, x = this.x + Math.cos(a) * 9, z = this.z + Math.sin(a) * 9, { land } = s, n = this.all.length;
    const l = this.wet ? land.pool(x, z, 5, n + 5, 1, Math.random) : SOFT.has(land.cls(x, z)) && land.open(x, z, 9) ? land.patch(x, z, 5, n + 5, 1.05, SOFT, Math.random) : [];
    if (l.length >= n) { this.habits.spots = l; this.habits.far = 16; this.move = 50 + Math.random() * 60; }
  }
  /** Out of the way of a car, with a lot of wing. */
  private aside(m: Member, s: Scene, x: number, z: number) {
    if (scatter(s.land, [m], x, z, 5, 9, 7, (px, pz) => (this.wet ? s.land.wet(px, pz, 0.8) : s.land.free(px, pz, 0.35)))) { m.bird.afloat = false; s.voices.honk(m.bird.x, m.bird.z); } else if (!m.haste) dodge(m, x, z, this.habits);
  }
  /** Where someone of radius r has to go so as not to walk through a goose. Whoever keeps pushing gets past in the end. */
  push(x: number, y: number, z: number, r: number, dt: number): [number, number] | null {
    for (const m of this.all) { const { bird: b } = m; if (m.trip) continue; const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz), w = r + 0.24 * b.size; if (d >= w || Math.abs(y - b.y) > 0.9) continue; if ((this.shove += dt * 1.5) > 2.4) { this.shove = 0; this.foe = null; this.bored = 5; dodge(m, x, z, this.habits); } return d > 1e-3 ? [(dx / d) * (w - d), (dz / d) * (w - d)] : [w, 0]; }
    return null;
  }
  draw(d: Draw, land: Land) { for (const m of this.all) { const b = m.bird; d.bird(b, 'goose', m.trip ? land.ground(b.x, b.z) : this.floor.get(m) ?? m.at.y, b.afloat ? 0 : this.sun); } }
}

/** Mallards on a pond, a pair or two, in late spring with a line of ducklings behind the hen. */
export class Ducks extends Band {
  readonly all: Member[] = [];
  private young: Bird[] = [];
  /** Where the hen has been, a point every few centimetres. */
  private wake: number[] = [];
  private habits: Habits;
  private safe: Spot[][] = []; private hunt = 0; private chat = 6 + Math.random() * 14;

  constructor(land: Land, spots: Spot[], pairs: number, ducklings: number, rnd: () => number) {
    super('mallard');
    this.habits = { spots, all: this.all, acts: [['stand', 5, 2, 7], ['dabble', 2.6, 2.5, 5.5], ['preen', 1.2, 3, 8]], roam: ducklings ? 0.75 : 0.55, gap: 0.55, far: 10, path: (a, b, c, d) => land.swim(a, b, c, d, 0.7) };
    const n = ducklings ? 1 : Math.min(spots.length, pairs * 2 + (rnd() < 0.3 ? 1 : 0));
    for (let i = 0; i < n; i++) { const hen = ducklings || i % 2 ? 1 : 0, m = member(new Bird(BUILDS.mallard, LOOKS.mallard + hen, 0.95 + 0.1 * rnd()), spots[i]); m.bird.afloat = true; m.bird.put(m.bird.x, m.at.y - m.bird.low, m.bird.z); this.all.push(m); }
    const a = this.all[0].bird, f = [-Math.sin(a.yaw), -Math.cos(a.yaw)];
    for (let i = 0; i < 90; i++) this.wake.push(a.x - f[0] * i * 0.05, a.z - f[1] * i * 0.05);
    for (let i = 0; i < ducklings; i++) { const b = new Bird(BUILDS.duckling, LOOKS.mallard + 2, 0.95 + 0.15 * rnd()), o = Math.min(89, 6 + i * 5); b.afloat = true; b.put(this.wake[o * 2], spots[0].y - b.low, this.wake[o * 2 + 1], a.yaw); this.young.push(b); }
    this.x = a.x; this.y = spots[0].y; this.z = a.z;
  }
  seen() { return this.all.map((m) => m.bird); }
  get flying() { return this.all.some((m) => m.trip); }

  update(s: Scene) {
    const { all, habits: h, young } = this, { dt, land } = s;
    this.shine(s);
    let x = 0, z = 0; for (const m of all) { x += m.bird.x; z += m.bird.z; } this.x = x / all.length; this.z = z / all.length;
    if (this.leaving && all.every((m) => land.unseen(m.bird.x, m.bird.y, m.bird.z, 0.45))) { this.gone = true; return; }
    const d = Math.hypot(s.x - this.x, s.z - this.z), lim = s.rides ? 3.5 + s.r + s.v : nerve(s, 1.15);
    if (d < 60) this.scout(s);
    if (d < 32 && (this.chat -= dt) < 0) { this.chat = 9 + Math.random() * 26; if (!s.night) (young.length && Math.random() < 0.6 ? s.voices.peep(this.x, this.z) : s.voices.quack(this.x, this.z)); }
    let scared = false;
    for (const m of all) {
      const b = m.bird, q = Math.hypot(s.x - b.x, s.z - b.z), near = q < lim && Math.abs(s.y - b.y) < 4;
      if (m.trip) { m.trip.step(b, dt, 0); if (m.trip.done) { m.trip = null; b.afloat = true; b.act = 'stand'; b.pace = 0.9; m.left = 1 + Math.random(); s.splash(b.x, m.at.y, b.z, 0.35); s.voices.splash(b.x, b.z); } continue; }
      if (near) { scared = true; if (!m.haste) { dodge(m, ...trouble(s, b.x, b.z), h); s.voices.quack(b.x, b.z, true); } }
      if (s.night && !near && !m.goal) { b.act = 'sleep'; b.pace -= b.pace * gain(6, dt); } else { if (b.act === 'sleep') b.act = 'stand'; potter(m, s, h); }
      b.ground(dt, q < 9 ? heading(s.x - b.x, s.z - b.z) : null);
      wave(b, s);
      const y = land.ground(b.x, b.z) - b.low + 0.012 * Math.sin(s.now * 1.6 + b.p[8] * 20);
      b.put(b.x, y, b.z);
    }
    if (scared && !young.length && (s.rides || s.v > 5) && all.some((m) => !m.trip && Math.hypot(s.x - m.bird.x, s.z - m.bird.z) < lim * 0.72)) this.burst(s);
    if (young.length) this.follow(s);
  }

  /** Little ones paddle after their mother, each in the wake of the one before. */
  private follow(s: Scene) {
    const { young, wake: W } = this, { dt, land } = s, a = this.all[0].bird, ex = a.x - W[0], ez = a.z - W[1], e = Math.hypot(ex, ez);
    if (e > 0.05) { W.unshift(a.x, a.z); if (W.length > 220) W.length = 220; }
    young.forEach((b, i) => {
      const o = Math.min(W.length / 2 - 1, 6 + i * 5) * 2, dx = W[o] - b.x + 0.05 * Math.sin(b.p[8] * 40 + b.x * 5), dz = W[o + 1] - b.z + 0.05 * Math.cos(b.p[8] * 50 + b.z * 5), d = Math.hypot(dx, dz), v = clamp(d * 2.2 - 0.12, 0, 1.9);
      b.pace += (v - b.pace) * gain(5, dt);
      if (d > 0.06) b.turn(heading(dx, dz), 5, dt);
      b.put(b.x - Math.sin(b.yaw) * b.pace * dt, b.y, b.z - Math.cos(b.yaw) * b.pace * dt);
      b.act = s.night && b.pace < 0.05 ? 'sleep' : 'stand';
      b.ground(dt, null);
      wave(b, s);
      b.put(b.x, land.ground(b.x, b.z) - b.low, b.z);
    });
  }
  private scout(s: Scene) {
    if (this.young.length || this.safe.length > 1 || (this.hunt -= s.dt) > 0) return;
    this.hunt = 0.15;
    const a = Math.random() * TAU, d = 22 + Math.random() * 30, l = s.land.pool(this.x + Math.cos(a) * d, this.z + Math.sin(a) * d, 3.5, this.all.length + 4, 0.8, Math.random);
    if (l.length >= this.all.length) this.safe.push(l);
  }
  private burst(s: Scene) {
    // The faster the boat, the less they wait for one another.
    const l = this.safe.filter((q) => Math.hypot(q[0].x - s.x, q[0].z - s.z) > 15), a: Spot = { x: this.x, y: this.y, z: this.z }, n = this.all.length, quick = 0.05 / Math.max(1, s.v / 4);
    for (const q of l) {
      const R = circuit(s.land, a, q[0], { speed: BUILDS.mallard.fly, away: heading(this.x - s.x, this.z - s.z), loops: 0.6, round: 14, wide: 1, rnd: Math.random }) ?? flutter(s.land, a, q[0], 9, 0.8);
      if (!R) continue;
      launch(s.land, this.all, R, this.all.map((m, i) => ({ ...q[i], y: q[i].y - m.bird.k.water * m.bird.size })), spread(n, 1, Math.random), s.x, s.z, quick);
      for (const [i, m] of this.all.entries()) { m.at = q[i]; m.bird.afloat = false; s.splash(m.bird.x, s.land.ground(m.bird.x, m.bird.z), m.bird.z, 0.3); }
      s.voices.wings(this.x, this.z, n); s.voices.quack(this.x, this.z, true);
      this.habits.spots = q; this.safe = [];
      return;
    }
    // Nowhere to go together: a short hop, each for itself.
    const gone = this.all.filter((m) => !m.trip), up = scatter(s.land, gone, s.x, s.z, 5, 10, 8, (x, z) => s.land.wet(x, z, 0.8), quick);
    if (!up) return;
    s.voices.wings(this.x, this.z, up); s.voices.quack(this.x, this.z, true);
    for (const m of gone) if (m.trip) { m.bird.afloat = false; s.splash(m.bird.x, s.land.ground(m.bird.x, m.bird.z), m.bird.z, 0.3); }
  }
  draw(d: Draw, land: Land) { for (const m of this.all) d.bird(m.bird, 'mallard', m.trip ? land.ground(m.bird.x, m.bird.z) : m.at.y, m.trip ? this.sun : 0); for (const b of this.young) d.bird(b, 'mallard', this.y, 0); }
}
