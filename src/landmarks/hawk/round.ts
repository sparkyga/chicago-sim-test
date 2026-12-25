import type { World } from '../../world/world';
import { GRAB, Grab, follow, meet, where, type Spot, type Way } from '../baseball/catch';
import { MPH, STEP, STREET, carry, launch, step, type Ball, type Surroundings } from '../baseball/flight';
import { AIM } from '../wrigley/plan';
import { following, through, type Sliced } from './ahead';
import { Block, on, type Car, type Event } from './block';
import { FISH, Legs, wrap } from './legs';
import { facing, spotAt, within, type Facing, type Place, type Tip } from './places';

/** One round of Ballhawk without a picture: nine balls, two regulars, and what one gets for each. Time runs in seconds from the crack of the bat. */
const { hypot, min, max, atan2, abs, sin, cos, exp, floor, PI } = Math, D = PI / 180;

export const BALLS = 9, DUDS = 3, VISITORS = 2;
/** On the fly, after one hop, picked up, and thrown back over the wall. */
export const POINTS = { fly: 3, hop: 2, pick: 1, back: 2 };
/** The most a round can bring, and what the medals ask for. */
export const MOST = (BALLS * 3) + VISITORS * POINTS.back, MEDALS: [number, number, number] = [12, 19, 26];
/** Seconds: from one ball to the next crack, before the first one, how long the ring is there for the first ball and how much shorter with every one after it,
 *  the look at whoever has caught it, a ball that somebody else has, and a fly that is caught at the wall. */
export const PACE = { lull: 1.8, first: 3.2, ring: 2.2, less: 0.12, mine: 1, theirs: 1, dud: 2.3 };
/** Throwing one back: the ring closes `wind` seconds after the button went down; up to `off` seconds beside the moment it still gets over. Whoever does nothing for `wait` seconds keeps the ball. It flies for `flies` seconds, and after `done` the one who threw it stands again, a stride farther. */
export const HEAVE = { wind: 0.95, off: 0.1, wait: 5, flies: 1.5, done: 0.7 };
/** The regulars: metres a second, seconds until they start, and how near somebody may be to a fly before they leave it to them. */
export const MATE = { speed: 5.2, notice: 0.9, leave: 3 };

export type Phase = 'lull' | 'air' | 'loose' | 'mine' | 'throw' | 'theirs' | 'over';
export type How = 'fly' | 'hop' | 'pick' | 'theirs' | 'lost';
/** What became of a ball, for the card. */
export interface Mark { x: number; z: number; how: How; points: number; visitors: boolean; /** Thrown back over the wall. */ back: boolean }
/** What happens, for eyes and ears. */
export type Said = Event | 'lull' | 'crack' | 'groan' | 'caught' | 'miss' | 'early' | 'mate' | 'tip' | 'lost' | 'chant' | 'thrown' | 'back' | 'short' | 'kept' | 'vault' | 'dive' | 'over9';

/** One ball, worked out before anybody hits it. */
export interface Hit {
  ball: Ball; way: Way;
  /** Where it can be caught in the air. */ spot: Spot;
  visitors: boolean; lefty: boolean; tip: Tip | null;
  /** Caught at the wall: nobody out here will ever see it. */ dud: boolean;
  /** Seconds after the crack at which each of the regulars can see it. */ shown: number[];
}
export interface Wish { /** Where to run, at most 1 long. */ x: number; z: number; /** The button went down, and how many seconds ago. */ press: boolean; ago: number; /** It is down. */ hold: boolean; /** Keep the ball of the visitors. */ keep: boolean }
export const IDLE: Wish = { x: 0, z: 0, press: false, ago: 0, hold: false, keep: false };

/** Nothing in the way: a good throw goes over whatever stands there. */
const FREE: Surroundings = { floor: () => -1e9, ground: () => STREET, wind: [0, 0] };
/** Somebody who has done this for thirty years: not fast, but there. They walk round cars. */
export class Mate {
  vx = 0; vz = 0; y = 0; yaw = PI;
  /** Where they go, and since when they have had something to do with their hands. */
  goal: [number, number] | null = null; plan: Spot | null = null;
  does: 'wait' | 'go' | 'catch' | 'tip' = 'wait'; since = 0;
  constructor(private world: World, private block: Block, public x: number, public z: number, readonly home: readonly [number, number]) { this.y = world.surface(x, z).y; }
  /** How fast they really are over the ground, being pushed aside included: legs have to know. */
  private went = 0;
  get speed() { return this.went; }
  /** `face` is the way whoever plays looks, at the ballpark: nobody stands right behind them, where the picture is taken from. */
  step(dt: number, look: { x: number; z: number }, me: { x: number; z: number }, face: number, others: readonly Mate[] = []) {
    this.since += dt;
    let tx = 0, tz = 0;
    if (this.goal) {
      let [gx, gz] = this.block.upTo(this.x, this.z, ...this.goal); const over = hypot(gx - this.goal[0], gz - this.goal[1]) > 0.1 && hypot(gx - this.x, gz - this.z) < 0.4; // it is behind a hedge: let it be
      // Round the nearer end of a car that stands in the way.
      for (const c of this.block.cars) {
        const w = 0.55, a = this.side(c, this.x, this.z), b = this.side(c, gx, gz);
        if (a[1] * b[1] >= 0 || abs(a[1]) < c.w) continue;
        const u = a[0] + ((b[0] - a[0]) * a[1]) / (a[1] - b[1]);
        if (abs(u) > c.l + w || hypot(this.x - c.x, this.z - c.z) > 9) continue;
        const e = (u > 0 ? 1 : -1) * (c.l + w + 0.15), v = Math.sign(a[1]) * (abs(a[0]) > c.l + 0.3 ? 0 : c.w + w);
        gx = c.x + e * c.hx - v * c.hz; gz = c.z + e * c.hz + v * c.hx; break;
      }
      const dx = gx - this.x, dz = gz - this.z, d = hypot(dx, dz), last = hypot(this.goal[0] - this.x, this.goal[1] - this.z), v = min(this.does === 'go' ? MATE.speed : 1.9, last * 3.2);
      if (last < 0.12 || over) this.goal = null; else { tx = (dx / d) * v; tz = (dz / d) * v; }
    }
    const k = 1 - exp(-6 * dt);
    this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k;
    // They make room for whoever plays.
    const ax = this.x - me.x, az = this.z - me.z, away = hypot(ax, az) || 1, push = max(0, 0.75 - away) * 5;
    const back = ax * sin(face) + az * cos(face), side = ax * cos(face) - az * sin(face), aside = back > 0.2 && back < 7 && abs(side) < 1.5 ? (side < 0 ? -1 : 1) * min(3.4, (1.5 - abs(side)) * 6) : 0;
    // Nor do two of them run into each other: both give way to their right, the sooner the faster they come together.
    let px = 0, pz = 0; for (const o of others) { if (o === this) continue; const bx = this.x - o.x, bz = this.z - o.z, l = hypot(bx, bz) || 1, room = 0.8 + 0.35 * max(0, -((this.vx - o.vx) * bx + (this.vz - o.vz) * bz) / l); if (l < room) { const w = min(3.2, (room - l) * 4); px += ((bx - 0.7 * bz) / l) * w; pz += ((bz + 0.7 * bx) / l) * w; } }
    const x0 = this.x, z0 = this.z, X = this.x + (this.vx + px + (ax / away) * push + cos(face) * aside) * dt, Z = this.z + (this.vz + pz + (az / away) * push - sin(face) * aside) * dt, p = this.world.collision.resolve(X, Z, this.y, this.y + 1.7, 0.3, 0.5);
    this.x = p.x; this.z = p.z; const y = this.world.surface(this.x, this.z).y; this.y += (y - this.y) * (1 - exp(-16 * dt));
    if (dt > 0) this.went += (min(6, hypot(this.x - x0, this.z - z0) / dt) - this.went) * (1 - exp(-14 * dt));
    const s = hypot(this.vx, this.vz), to = s > 0.5 ? atan2(-this.vx, -this.vz) : atan2(this.x - look.x, this.z - look.z);
    this.yaw = wrap(this.yaw + wrap(to - this.yaw) * (1 - exp(-7 * dt)));
  }
  private side(c: Car, x: number, z: number): [number, number] { const dx = x - c.x, dz = z - c.z; return [dx * c.hx + dz * c.hz, dz * c.hx - dx * c.hz]; }
}

export class Round {
  readonly block: Block; readonly me: Legs; readonly mates: Mate[]; readonly face: Facing;
  phase: Phase = 'lull'; T = -PACE.first;
  /** Balls that have come over the wall so far, and everything that was hit. */
  n = 0; private k = 0;
  points = 0; readonly marks: Mark[] = [];
  /** The order of the day: nine that go out and three that do not. */
  private order: { dud: boolean; visitors: boolean }[] = [];
  /** Balls that have been worked out and wait for their turn. */
  readonly next: Hit[] = [];
  hit: Hit | null = null; ball: Ball | null = null;
  grab: Grab | null = null;
  /** How the player got this ball, and seconds since; how the last try went. */
  got: { how: 'fly' | 'hop' | 'pick'; points: number; by: Legs['doing'] } | null = null; since = 0;
  /** Seconds since the button went down for a throw, or -1; how far beside the moment it was let go; the way it flies then. */
  wind = -1; late = 0; flung: { t: number; ok: boolean; way: Way } | null = null;
  say: (e: Said) => void = () => {};
  private live: Block; private acc = 0; private tried: { x: number; z: number } | null = null; private last: [number, number]; private hopped = 0; private mateHas = -1;
  private surface = (x: number, z: number) => this.world.surface(x, z).y;

  constructor(private world: World, readonly place: Place, wind: [number, number], private rnd: () => number = Math.random) {
    const ground = place.park ? { shut: place.shut, field: place.field, yard: world.surface(place.start[0], place.start[1]).y } : place;
    this.face = facing(place); this.block = new Block(world, ground, wind); this.live = new Block(world, ground, wind);
    this.live.say = (e) => { if (e === 'hop' || e === 'roof') this.hopped++; this.say(e); };
    const [x, z, yaw] = place.start; this.view = yaw;
    this.me = new Legs(world, this.block, x, z, yaw);
    this.mates = place.mates.map(([a, b]) => new Mate(world, this.block, a, b, [a, b]));
    this.last = [x, z];
    // Never at the very beginning: two of the visitors, and three that somebody catches at the wall.
    const real = Array.from({ length: BALLS }, () => ({ dud: false, visitors: false })), pick = (from: number, n: number) => { const s = new Set<number>(); while (s.size < n) s.add(from + floor(rnd() * (BALLS - from))); return [...s]; };
    for (const i of pick(1, VISITORS)) real[i].visitors = true;
    const before = new Set(pick(1, DUDS));
    real.forEach((r, i) => { if (before.has(i)) this.order.push({ dud: true, visitors: this.rnd() < 0.3 }); this.order.push(r); });
  }

  // ------------------------------------------------------------ the balls --
  /** Work on the next ball for about a thousandth of a second, so call it in every frame; true when `ahead` of them are ready, or there are no more. */
  prepare(ahead = 99): boolean {
    const i = this.k + this.next.length;
    if (i >= this.order.length || this.next.length >= ahead) return true;
    const { dud, visitors } = this.order[i], r = (this.work ??= dud ? this.dud(visitors) : this.draw(visitors, this.next.length + this.n)).next();
    if (r.done) { this.work = null; this.next.push(r.value); }
    return false;
  }
  private work: Sliced<Hit> | null = null;
  /** Follow a ball through everything, in slices. No further than anybody would run after it. */
  private trace(b: Ball, seconds: number, stop: (q: Ball) => boolean) { const B = this.block.reset(); let n = B.asked; return following(b, B, B.under_, seconds, stop, () => B.asked - n > 48 && ((n = B.asked), true)); }
  private *draw(visitors: boolean, i: number): Sliced<Hit> {
    const { place, rnd } = this, [x0, x1, z0, z1] = place.zone, S = place.shut;
    for (let n = 1; ; n++) {
      const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), far = hypot(x - place.start[0], z - place.start[1]);
      // The first one comes close to where one stands. Later ones may come anywhere, but seldom right there or to the far ends, and not twice to the same place.
      if (n < 120 && (i ? rnd() > (far < 9 ? 0.5 : far > 32 ? 0.5 : 1) || hypot(x - this.last[0], z - this.last[1]) < 8 : far > 9 || far < 3)) continue;
      yield;
      if (!this.stands(x, z) || this.behind(x, z)) continue;
      const more = n > 60 ? 0.06 : 0, up = place.up[0] + (place.up[1] - place.up[0]) * rnd(), b = yield* aimed(place, this.block.wind, x, z, this.surface(x, z) + 0.1, up);
      const mph = hypot(b.vx, b.vy, b.vz) / MPH;
      if (mph < place.mph[0] * (1 - more) || mph > place.mph[1] * (1 + more)) continue;
      // One that meets a roof or a tree before it comes down is none anybody wants: it need not be followed to the gutter, or the first ball of a round is late.
      const high = this.surface(x, z) + 2.6; let first = 0;
      const way = yield* this.trace(b, 15, (q) => { if (q.hits && !first) first = q.y > high ? 2 : 1; return first === 2 || (q.hits > 0 && (!this.block.outside || !within(S, q.x, q.z, 6))); }), s = way.hands[0];
      if (!s || !way.down || s.hops || !this.block.gone || !within(place.zone, s.x, s.z) || !this.stands(s.x, s.z) || way.down.up > 2.1 || s.t < place.air[0] - more * 10 || s.t > place.air[1] + more * 10) continue;
      if (place.park && hypot(s.x - place.start[0], s.z - place.start[1]) > 26) continue;
      if (this.behind(s.x, s.z)) continue;
      this.last = [s.x, s.z];
      const shown: number[] = []; for (const [mx, mz] of place.mates) shown.push(yield* this.showing(way, mx, mz));
      return this.hitting(b, way, s, visitors, shown);
    }
  }
  private hitting(b: Ball, way: Way, s: Spot, visitors: boolean, shown: number[]): Hit {
    const { place, rnd } = this;
    const F = this.face, tip: Tip | null = place.parts.find(([, axis, line, side]) => ((axis === 'ahead' ? s.x * F.fx + s.z * F.fz : s[axis]) - line) * side > 0)?.[0] ?? null;
    return { ball: b, way, spot: s, visitors, lefty: tip === 'east' || tip === 'south' || (tip !== 'west' && tip !== 'north' && rnd() < 0.4), tip, dud: false, shown };
  }
  /** One that comes down in a glove at the foot of the wall. */
  private *dud(visitors: boolean): Sliced<Hit> {
    // In a park somebody in the infield has it.
    const { place, rnd, face, place: { park, bat } } = this, [x, z] = spotAt(face, park ? bat[0] * face.fx + bat[2] * face.fz - 15 - 6 * rnd() : face.end + 21 + 3 * rnd(), park ? bat[0] * face.rx + bat[2] * face.rz + 14 * (rnd() - 0.5) : face.mid + 24 * (rnd() - 0.5)), b = yield* aimed(place, this.block.wind, x, z, park ? bat[1] : 8, (park ? 58 : 30) + 6 * rnd());
    const way = yield* this.trace(b, 7, (q) => q.hits > 0), s = way.down ?? way.end;
    return { ball: b, way, spot: s, visitors, lefty: rnd() < 0.4, tip: null, dud: true, shown: [] };
  }
  /** Is it behind a hedge, as one sees it from the middle of the street? */
  private behind(x: number, z: number) { const { place: { start }, face: F } = this, k = (start[0] - x) * F.fx + (start[1] - z) * F.fz; return this.block.fenced(x, z, x + F.fx * k, z + F.fz * k); }
  /** Can one get to a ball there? */
  private stands(x: number, z: number) { const y = this.surface(x, z), p = this.world.collision.resolve(x, z, y, y + 1.75, 0.34, 0.55); return hypot(p.x - x, p.z - z) < 0.8 && this.me.open(p.x, p.z); }
  /** From when on somebody at x, z sees it: the last stretch of its way without anything in between. */
  shown(w: Way, x: number, z: number) { return through(this.showing(w, x, z)); }
  private *showing(w: Way, x: number, z: number): Sliced<number> {
    const y = this.surface(x, z) + 1.65, p = [0, 0, 0, 0]; let t = w.hands[0]?.t ?? w.end.t;
    for (let i = 1; t > 0.4; t -= 0.1) { where(w, t, p); if (!this.block.sees(x, y, z, p[0], p[1], p[2])) break; if (i++ % 6 === 0) yield; }
    return t;
  }

  // -------------------------------------------------------------- the round --
  /** Seconds until the ball can be caught, or a large number. */
  get left() { return this.grab && (this.phase === 'air' || this.phase === 'loose') ? this.grab.spot.t - this.T : 99; }
  /** What the people at the rail see: they know at once whether it goes out. */
  get outward() { return this.phase === 'air' && this.T > 1.2 && !this.hit!.dud ? this.hit!.spot : null; }

  step(dt: number, w: Wish) {
    if (dt <= 0) return;
    if (this.phase === 'over') { this.me.step(dt, 0, 0); this.regulars(dt, this.me); return; }
    this.T += dt; this.since += dt;
    const { me } = this;
    if (this.phase === 'lull') {
      if (this.T - dt <= -PACE.lull && this.T > -PACE.lull) this.say('lull');
      if (this.T >= 0) this.crack();
    }
    if (this.ball && (this.phase === 'air' || this.phase === 'loose')) this.fly(dt);
    const look = this.ball && this.phase !== 'lull' ? this.ball : { x: this.place.bat[0], z: this.place.bat[2] }, was = me.doing, still = this.phase === 'mine' || this.phase === 'throw';
    me.step(dt, still ? 0 : w.x, still ? 0 : w.z, still ? { x: this.place.bat[0], z: this.place.bat[2] } : look);
    if (me.doing === 'vault' && was !== 'vault') this.say('vault');
    this.regulars(dt, look);
    if (this.phase === 'air' && this.hit!.dud) { if (this.T > PACE.dud) { this.say('groan'); this.go(); } return; }
    if (this.phase === 'air' || this.phase === 'loose') this.hands(dt, w);
    else if (this.phase === 'mine') { if (this.since > PACE.mine) { if (this.hit!.visitors) { this.phase = 'throw'; this.since = 0; this.wind = -1; this.flung = null; this.say('chant'); } else this.go(); } }
    else if (this.phase === 'throw') this.heave(dt, w);
    else if (this.phase === 'theirs' && this.since > PACE.theirs) this.go();
  }

  private crack() {
    this.hit = this.next.shift() ?? null;
    if (!this.hit) { this.T = -0.1; this.prepare(); return; } // still being worked out: a moment longer
    this.k++;
    if (!this.hit.dud) this.n++;
    this.phase = 'air'; this.T = 0; this.acc = 0; this.hopped = 0; this.mateHas = -1; this.tried = null; this.got = null;
    this.ball = { ...this.hit.ball }; this.live.reset();
    this.grab = this.hit.dud ? null : new Grab(this.hit.spot, { ...GRAB, ring: PACE.ring - PACE.less * (this.n - 1) });
    this.say('crack');
  }
  private fly(dt: number) { this.acc += dt; while (this.acc >= STEP) { this.acc -= STEP; step(this.ball!, this.live); } }

  /** Whatever the player does with the ball while it is up or runs about. */
  private hands(dt: number, w: Wish) {
    const { me, T } = this, b = this.ball!, way = this.hit!.way, g = this.grab;
    if (g) {
      const left = g.spot.t - T, late = g.rules.late, [qx, qz] = me.soon(max(0, left)), far = hypot(g.spot.x - qx, g.spot.z - qz);
      const shut = g.shut > 0;
      if (me.free && !this.tried && left > 0 && left <= late && !shut) {
        if (w.press) { this.tried = { x: qx, z: qz }; const how = this.how(g.spot, qx, qz, far); if (how === 'dive') this.say('dive'); me.reach(how, g.spot.x, g.spot.z, left, how === 'dive' || how === 'stretch' ? null : this.facing(g.spot), far > g.rules.near + g.rules.far ? 1.6 + me.speed * left : 9); }
        else if (far < g.rules.near - 0.08) { this.tried = { x: qx, z: qz }; me.reach('catch', g.spot.x, g.spot.z, left, me.speed > 2.5 ? null : this.facing(g.spot)); }
      }
      if (w.press && left > late && !shut && left < 1.6) this.say('early');
      const at = this.tried ?? me, r = g.update(T, dt, at.x, at.z, me.speed, w.press, w.ago);
      if (r) {
        this.grab = null; const hops = g.spot.hops, by = me.doing;
        if (r.ok) { this.have(hops ? (hops > 1 ? 'pick' : 'hop') : 'fly', by); return; }
        this.tried_ = r.far; if (this.tried) this.say('miss');
        this.tried = null; if (this.phase === 'air') this.phase = 'loose';
        // It comes up again: the next time it falls past a raised glove.
        const s = way.hands.find((h) => h.t > g.spot.t + 0.25);
        if (s) this.grab = new Grab(s, { ...GRAB, ring: 1.3 });
        this.land = T;
      }
    }
    if (this.phase !== 'loose') return;
    // On the ground, or nearly.
    const y = b.y - this.surface(b.x, b.z), v = hypot(b.vx, b.vz), d = hypot(b.x - me.x, b.z - me.z), c = this.live.carAt(b.x, b.z), under = c && b.y < c.y + 0.3;
    if (me.doing === 'fish' && me.t >= FISH) { this.have('pick', 'fish'); return; }
    if (me.doing === 'scoop' || (me.doing === 'dive' && this.low)) { if (me.t >= 0 && this.low) { this.low = false; if (d < 1.15) { this.have('pick', me.doing); return; } } } else if (me.free && y < 0.8) {
      if (under) { if (v < 0.6 && this.beside(c, b, me)) me.fish(c, b.x, b.z); } else {
        const s = 0.22, p = where(way, T + s, [0, 0, 0, 0]), [qx, qz] = me.soon(s), near = hypot(p[0] - qx, p[2] - qz);
        if (near < 0.95 && v < 11) { this.low = true; me.reach('scoop', p[0], p[2], s, null); } else if (w.press && near < 2.3) { this.low = true; me.reach('dive', p[0], p[2], 0.3, null); this.say('dive'); }
      }
    }
    if (!within(this.place.shut, b.x, b.z, 4) || T > this.land + 8 || (b.state === 'rest' && !this.stands(b.x, b.z) && !under && T > this.land + 2)) this.end('lost');
  }
  private low = false; private land = 0;
  /** How far away the ball was when the last try missed it. */
  tried_ = 0;
  private beside(c: Car, b: Ball, me: Legs) { const dx = me.x - c.x, dz = me.z - c.z, u = dx * c.hx + dz * c.hz, v = abs(dz * c.hx - dx * c.hz), q = (b.x - c.x) * c.hx + (b.z - c.z) * c.hz; return v < c.w + 0.95 && abs(u - q) < 1.2; }

  /** Up for one that goes over the head, flat out for one that is far off or when running, else a long arm. */
  private how(s: Spot, x: number, z: number, far: number): 'catch' | 'stretch' | 'leap' | 'dive' {
    if (far <= GRAB.near) return 'catch';
    const p = where(this.hit!.way, s.t - 0.1, [0, 0, 0, 0]), bx = s.x - p[0], bz = s.z - p[2], l = hypot(bx, bz) || 1, on_ = ((s.x - x) * bx + (s.z - z) * bz) / (l * far);
    return on_ > 0.45 && far < GRAB.near + 0.75 ? 'leap' : far > GRAB.near + 0.7 || this.me.speed > 4.5 ? 'dive' : 'stretch';
  }
  /** Toward where the ball comes from. */
  private facing(s: Spot) { const p = where(this.hit!.way, s.t - 0.25, [0, 0, 0, 0]), dx = p[0] - s.x, dz = p[2] - s.z; return hypot(dx, dz) < 0.4 ? null : atan2(-dx, -dz); }

  private have(how: 'fly' | 'hop' | 'pick', by: Legs['doing']) {
    this.got = { how, points: POINTS[how], by }; this.points += POINTS[how]; this.note(how, POINTS[how]);
    this.phase = 'mine'; this.since = 0; this.grab = null; this.low = false; this.say('caught');
  }
  private note(how: How, points: number) { const s = this.hit!.spot; this.marks.push({ x: s.x, z: s.z, how, points, visitors: this.hit!.visitors, back: false }); }
  private end(how: 'theirs' | 'lost') { this.note(how, 0); this.phase = 'theirs'; this.since = 0; this.grab = null; this.low = false; this.say(how === 'lost' ? 'lost' : 'mate'); }
  /** On to the next one. */
  private go() {
    this.hit = null; this.ball = null; this.grab = null; this.tried = null; this.wind = -1; this.flung = null;
    if (this.n >= BALLS) { this.phase = 'over'; this.T = 0; this.say('over9'); return; }
    this.phase = 'lull'; this.T = -PACE.lull - 0.001;
  }

  /** A ball of the visitors goes back where it came from, if one lets go at the right moment. */
  private heave(dt: number, w: Wish) {
    const { me } = this;
    if (this.flung) {
      const f = this.flung; f.t += dt;
      if (f.t >= HEAVE.done && f.t - dt < HEAVE.done) me.along(this.ahead);
      if (f.t < this.flies) return;
      if (f.ok) { this.points += POINTS.back; const m = this.marks[this.marks.length - 1]; m.back = true; m.points += POINTS.back; this.say('back'); }
      this.go(); return;
    }
    if (this.wind < 0) {
      if (w.keep || this.since > HEAVE.wait) { this.say('kept'); this.go(); return; }
      if (w.press && !(me.doing === 'up' && me.t < 0.5)) { this.wind = w.ago; this.say('lull'); }
      return;
    }
    this.wind += dt;
    if (w.hold && this.wind < HEAVE.wind + 0.3) return;
    this.late = this.wind - (w.hold ? 0 : w.ago) - HEAVE.wind;
    if (this.late < -0.42) { this.wind = -1; return; } // let go long before: nothing has been thrown yet
    const ok = abs(this.late) <= HEAVE.off;
    this.flung = { t: 0, ok, way: follow(this.lob(ok), ok ? FREE : this.live.reset(), this.surface, this.flies + 1) }; this.say(ok ? 'thrown' : 'short');
  }
  /** How far ahead the throw has taken whoever plays: the figure knows. */
  ahead = 0;
  /** Seconds until a throw is over: a wall is near, home plate is not. */
  private get flies() { return this.place.park ? 2.3 : HEAVE.flies; }
  /** The throw: over the wall, or against it. In a park it goes to home plate, or somewhere else. */
  private lob(ok: boolean): Ball {
    if (this.place.park) { const { me, place: { bat } } = this, dx = bat[0] - me.x, dz = bat[2] - me.z, d = hypot(dx, dz), a = atan2(dx, -dz) + (ok ? 0 : this.late < 0 ? 0.2 : -0.16), up = (ok ? 27 : this.late < 0 ? 40 : 14) * D; return launch(me.x + sin(a) * 0.9, me.y + 1.9, me.z - cos(a) * 0.9, a, Math.sqrt((9.81 * d * d) / (2 * cos(up) ** 2 * (d * Math.tan(up) + 1))) * (ok ? 1.1 : 0.94), up, 0, 0, 0, 'big'); }
    const { me, place, face: F } = this, side = me.x * F.rx + me.z * F.rz, [tx, tz] = spotAt(F, F.end + 14, side + (place.bat[0] * F.rx + place.bat[2] * F.rz - side) * 0.22), d = hypot(tx - me.x, tz - me.z), a = atan2(tx - me.x, -(tz - me.z)), up = ok ? 47 * D : (this.late < 0 ? 62 : 22) * D, v = ok ? Math.sqrt((9.81 * d * d) / (2 * cos(up) ** 2 * max(2, d * Math.tan(up) - 9))) * 1.06 : 16;
    return launch(me.x + sin(a) * 0.9, me.y + 1.9, me.z - cos(a) * 0.9, a, v, up, 0, 20, 0, 'hard');
  }

  // ----------------------------------------------------------- the regulars --
  private regulars(dt: number, look: { x: number; z: number }) {
    const { mates, me, hit, T } = this, b = this.ball;
    if (hit && !hit.dud && b && (this.phase === 'air' || this.phase === 'loose')) {
      const best = { i: -1, t: 1e9 };
      mates.forEach((m, i) => {
        if (m.does === 'catch' || T < (hit.shown[i] ?? 9) + MATE.notice + 0.25 * i) return;
        if (!m.plan || m.plan.t < T || this.phase === 'loose') m.plan = meet(hit.way, { x: m.x, z: m.z, speed: MATE.speed, notice: T, reach: 0.8, high: 2.1 }, (x, z) => { const p = this.world.collision.resolve(x, z, m.y, m.y + 1.7, 0.36, 0.5); return [p.x, p.z]; });
        if (m.plan && m.plan.t < best.t) { best.t = m.plan.t; best.i = i; }
      });
      mates.forEach((m, i) => {
        const s = m.plan; if (!s || m.does === 'catch') return;
        // Every fly near you is yours. One of them goes for the ball, the other one stays clear of it.
        const leave = this.phase === 'air' && hypot(me.soon(0.5)[0] - hit.spot.x, me.soon(0.5)[1] - hit.spot.z) < MATE.leave, busy = me.doing !== 'run' && me.doing !== 'up' && me.doing !== 'vault' && hypot(me.x - b.x, me.z - b.z) < 3;
        const off = leave || i !== best.i ? (leave ? 2.3 : 3.4) : 0, dx = m.x - s.x, dz = m.z - s.z, d = hypot(dx, dz) || 1;
        m.goal = off ? (d < off + 0.2 ? null : [s.x + (dx / d) * off, s.z + (dz / d) * off]) : [s.x, s.z]; m.does = 'go';
        const y = b.y - this.surface(b.x, b.z);
        if (!off && !busy && T > (hit.shown[i] ?? 0) && y < 2.1 && hypot(m.x - b.x, m.z - b.z) < 0.85 && (this.phase === 'loose' || T > hit.spot.t - 0.02) && !(this.live.carAt(b.x, b.z) && hypot(b.vx, b.vz) > 1)) { m.does = 'catch'; m.since = 0; m.goal = null; this.mateHas = i; }
      });
      if (this.mateHas >= 0) this.end('theirs');
    } else for (const m of mates) {
      if (this.phase === 'mine' && this.since < 0.05 && this.got?.how === 'fly' && hypot(m.x - me.x, m.z - me.z) < 7) { m.does = 'tip'; m.since = 0; m.goal = null; if (this.since - dt <= 0) this.say('tip'); }
      // Whoever has the ball gets some room, and the view.
      const { rx, rz } = this.face, side = (m.x - me.x) * rx + (m.z - me.z) * rz, go = (side < 0 ? -3.2 : 3.2) - side; if (m.does !== 'tip' && hypot(m.x - me.x, m.z - me.z) < 2.7 && !m.goal) m.goal = [m.x + rx * go, m.z + rz * go];
      if (this.phase === 'over') { m.does = 'wait'; m.plan = null; } else if (this.phase === 'theirs' || this.phase === 'mine' || (m.does !== 'wait' && m.since < 1.3 && m.does !== 'go')) continue;
      if (m.does !== 'wait') { m.does = 'wait'; m.plan = null; }
      if (!m.goal && hypot(m.x - m.home[0], m.z - m.home[1]) > 1.2) m.goal = [m.home[0], m.home[1]];
    }
    for (const m of mates) m.step(dt, look, me, this.view, mates);
  }
  /** The way the picture looks, for the regulars: whoever draws it says so. */
  view: number;
  /** Which of the regulars has the ball, or -1. */
  get holder() { return this.phase === 'theirs' ? this.mateHas : -1; }
}

/** A launch that comes down at x, z when nothing is in its way. One trial after the other, a slice each. */
export function* aimed(p: Place, wind: readonly [number, number], x: number, z: number, y: number, up: number): Sliced<Ball> {
  const [bx, by, bz] = p.bat, far = hypot(x - bx, z - bz), to = atan2(x - bx, -(z - bz)), aim = p.park ? p.park.turn * D : AIM;
  let v = p.park ? 30 : 48, side = to - aim, b!: Ball;
  for (let i = 0; i < 6; i++) {
    b = p.park ? launch(bx, by, bz, aim, v, up * D, side, 0, 0, 'big') : launch(bx, by, bz, aim, v, up * D, side, max(-160, min(330, 60 + 7.42 * up)), max(-0.35, min(0.35, side * 0.3)));
    const c = carry(b, y, wind, p.park ? { level: y, open: true } : {}), d = hypot(c.x - bx, c.z - bz), a = atan2(c.x - bx, -(c.z - bz));
    if (abs(d - far) < 0.2 && abs(wrap(a - to)) * far < 0.2) break;
    v *= (far / d) ** 0.75; side -= wrap(a - to);
    yield;
  }
  return b;
}
export { on };
