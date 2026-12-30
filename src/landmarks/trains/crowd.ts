import { clip, type Motion } from '../../anim/clips';
import { chatting, HOLDS, sitting, STANDS, type Sit } from '../../anim/company';
import { sitDown, standUp } from '../../anim/made';
import { U } from '../../render/materials';
import { chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import { People, WEAR, folk, type Folk, type Person } from '../../render/people';
import { DOOR, SEATS, STAND } from './car';
import { Fleet, shut, sway, type Train } from './fleet';
import { closing, EDGE, FLOOR, type Pose } from './line';
import type { Station } from './station';
import type { V3 } from '../../anim/rig';

/** Figures at most, metres within which passengers are drawn, walking speed. */
const MAX = 84, RIDERS = 27, PACE = 1.35;
/** Height of the seats in a car and on a bench above the floor, and how far in front of a seat one stands before sitting down. */
const SEAT = 0.44, BENCH = 0.45, FRONT = 0.34;
/** Poles from floor to ceiling, in the frame of a car: whoever stands holds on to the nearest one. */
const POLES: [number, number][] = [2.5, 4.62].flatMap((x) => [1, -1].flatMap((e) => [1, -1].map((s) => [x * e, 0.44 * s] as [number, number])));
const GRIP: V3 = [0, 1, 0], ease = (v: number) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** The seat beside one of the double seats that look ahead, or -1: the one by the window has an even number. */
const beside = (j: number) => (j % 16 < 10 ? j ^ 1 : -1);
/** Seconds of the loop that is the same for both of a pair. */
const nearest = (x: number, z: number) => POLES.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a));
/** Which way somebody stands beside a pole so that it is half in front of them, on the left or on the right. */
const facing = (x: number, z: number, left: boolean) => { const [px, pz] = nearest(x, z); return Math.atan2(-(pz - z), px - x) + (left ? -0.85 : 0.85); };
/** In front of a seat, where one turns round and sits down; and how one gets there from the aisle. */
const before = (j: number): [number, number] => { const [x, z, f] = SEATS[j]; return [x - 0.03 + FRONT * Math.cos(f), z - FRONT * Math.sin(f)]; };
const WAVE = () => clip('wave'), CHEER = () => clip('cheer');
const BENCHED: Sit[] = ['phone', 'ease', 'folded', 'book'];
const together = (m: Motion): Motion => { const t0 = U.uTime.value; return { get length() { return m.length; }, loop: true, grips: m.grips, points: m.points, sample: (_, o) => m.sample(U.uTime.value - t0, o) }; };
const hash = (a: number, b: number, c: number) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Repeatable random numbers, so the same people sit in the same train every time it is looked at. */
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** Number of a train for the hash. Trains of two lines can have the same one; `key` is their own. */
const id = (tr: Train) => tr.key % 1e6;

/** Someone on foot at the station near the player. */
interface Walker {
  who: number; mode: Person['mode'];
  x: number; y: number; z: number; yaw: number;
  /** wait: on the platform. walk: on the way there. board: heading for a door. ride: in a car. leave: on the way out. rest: outside, done. */
  state: 'wait' | 'walk' | 'board' | 'ride' | 'leave' | 'rest';
  /** Points still to walk through, in world metres with heights. */
  path: number[][];
  /** Platform and route they want, and their waiting place along it. */
  plat: number; route: number; spot: number;
  /** The train they board, ride or get off, the car, their place in it and the place they walk to. */
  tr: Train | null; car: number; cx: number; cz: number; tx: number; tz: number;
  /** Gets off at the next stop, by the door at this x. */
  off: number;
  /** Seconds spent waiting for the player to step aside. */
  held: number;
  /** Closest so far to the next point, seconds without getting closer, and seconds left of squeezing past whatever is in the way. */
  best: number; lost: number; squeeze: number;
  /** Whose clothes and ways they have, if they sat there before anybody took a closer look; without a bag. */
  as: number; light: boolean;
  /** Their seat in the car, or their place on a bench of the platform: the number, and what they are doing with it since how many seconds. */
  seat: number; bench: [number, number, number, number] | null; act: '' | 'sit' | 'up' | 'down'; at: number;
  /** Seconds until they get up for their stop, and corners on the way through the car. */
  wake: number; via: [number, number][];
  /** How far from the edge they wait. */
  deep: number;
  /** What the upper body does, what they look at, where they turn to while they wait, and who came with them. */
  over: Motion | null; eye: { x: number; y: number; z: number } | null; to: number; mate: Walker | null;
  /** In the car: how far they have turned to the left from the way it goes, and whether they hold on to a pole. */
  turn: number; grips: boolean;
}
/** A figure that somebody has at the moment. */
interface Part { p: Person; at: number; /** The pole in their hand, in their own frame. */ pole: V3 }
interface Floor { x: number; y: number; z: number; a: number; fore: number; side: number; vf: number; vs: number; v: number; turn: number; beat: number }

/** Passengers in the cars nearby and a few people on the platforms. Nobody is kept anywhere else. */
export class Crowd {
  readonly people = new People(MAX, 58, 7);
  /** Figures that nobody has at the moment, and who has the others: by a number that stays with them, so that nobody turns into somebody else when a train comes in. */
  private free: Person[] = []; private cast = new Map<number, Part>(); private beat = 0; private dt = 0;
  /** The cars nearby that move, for the feet of those who stand in them. */
  private floors = new Map<number, Floor>();
  /** Seats that somebody has left, by train. */
  private left = new Map<number, Set<number>>();
  /** Clothes: summer, winter, and both again for people who sit, without bags. */
  private looks: Folk[][] = [[], [], [], []];
  private cold = 0; private share = 1;
  private slow = 0; private more = 0; private serial = 1;
  private st: Station | null = null;
  private walkers: Walker[] = [];
  private served = new Set<number>();
  /** The player's car, seat and place in it, while riding. */
  mine: { tr: Train; car: number; seat: number; x: number; z: number } | null = null;

  constructor(private g: Game, private fleet: Fleet, private stations: Station[]) {
    const r = rnd(4711), light = (f: Folk) => ({ ...f, wear: f.wear & ~(WEAR.backpack | WEAR.bag | WEAR.skirt) });
    for (let i = 0; i < 60; i++) { const a = folk(r), b = folk(r, { cold: true }); a.wear &= ~WEAR.bag; b.wear &= ~WEAR.bag; this.looks[0].push(a); this.looks[1].push(b); this.looks[2].push(light(a)); this.looks[3].push(light(b)); }
    for (let i = 0; i < MAX; i++) this.free.push(this.people.add({ x: 0, y: -99, z: 0, folk: this.looks[0][0], phase: r(), hidden: true }));
    for (const m of this.people.root.children) m.castShadow = false;
    fleet.onCar.push((tr, i, q, d) => { if (d < RIDERS) this.riders(tr, i, q); });
    g.stage.scene.add(this.people.root);
  }

  /** Is there a passenger on this seat, or somebody on the way to it? */
  seated(tr: Train, car: number, seat: number) { return this.sits(tr, car, seat) || this.walkers.some((w) => w.tr === tr && w.car === car && w.seat === seat); }
  /** One of those who were in the train all along. */
  private sits(tr: Train, car: number, seat: number) { return this.g.settings.life > 0 && hash(id(tr), car + 1, seat + 1) < 0.17 * this.share && !this.left.get(tr.key)?.has(car * 100 + seat); }

  /** Nobody on this seat, for as long as the train runs. */
  vacate(tr: Train, car: number, seat: number) { let s = this.left.get(tr.key); if (!s) this.left.set(tr.key, (s = new Set())); s.add(car * 100 + seat); }
  /** Somebody on a train has rung a bell: everybody who waits looks there and waves, one after the other. The trains set it for as long as that goes on. */
  hail: { x: number; y: number; z: number; since: number } | null = null;

  begin(dt: number) { this.beat++; this.dt = dt; }

  private put(key: number, who: number, x: number, y: number, z: number, yaw: number, mode: Person['mode'], speed = 0, on: Person['on'] = null, light = mode === 'sit'): Part | null {
    let c = this.cast.get(key);
    if (!c) { const p = this.free.pop(); if (!p) return null; p.motion = p.over = p.led = p.look = p.prop = null; p.lives = false; p.seat = undefined; this.cast.set(key, (c = { p, at: 0, pole: [0, 0, 0] })); }
    const p = c.p;
    c.at = this.beat; p.on = on; p.x = x; p.y = y; p.z = z; p.yaw = yaw; p.mode = mode; p.speed = speed; p.hidden = false; p.phase = (who * 0.617) % 1; p.scale = 0.94 + ((who * 7) % 11) * 0.01;
    p.folk = this.looks[this.cold + (light ? 2 : 0)][who % 60];
    return c;
  }
  /** What somebody in a seat of a car passes the time with. `pair` is for two who sit side by side. */
  private pastime(tr: Train, i: number, j: number, who: number, pair: boolean): Motion {
    const k = id(tr), z = SEATS[j][1], n = who % 3;
    if (pair) { const inner = j % 2, first = Math.min(j, j ^ 1); return chatting(Math.floor(hash(k, i, first) * 3), inner as 0 | 1, { seat: SEAT, left: (inner ? -1.1 : 1.1) * Math.sign(z) }); }
    const w = hash(who, 17, 3), window = beside(j) >= 0 && !(j % 2), way: Sit = window && w < 0.55 ? (z > 0 ? 'right' : 'left') : (['phone', 'phone', 'book', 'doze', 'ease', 'folded', 'book', 'phone'] as const)[Math.floor(hash(who, 5, n) * 8)];
    return sitting(way, SEAT, hash(who, 2, 6));
  }
  private seat(c: Part | null, m: Motion) { if (!c) return; const p = c.p; p.look = this.g.passing.mind(p, this.dt, true)?.look ?? null; p.seat = SEAT; p.motion = m; p.prop = HOLDS.get(m) ?? null; }
  /** A hand on the pole that is nearest to a place in the car. `turn` is how far they have turned to the left from the way the train goes. */
  private hold(c: Part | null, x: number, z: number, turn: number) {
    if (!c) return;
    const [px, pz] = nearest(x, z), k = 1 / c.p.scale, dx = (px - x) * k, dz = (pz - z) * k, a = Math.cos(turn), b = Math.sin(turn), P = c.pole;
    P[0] = dx * a - dz * b; P[1] = 1.2 + 0.16 * c.p.phase; P[2] = dx * b + dz * a;
    const hand = P[2] < 0 ? 1 : 0; if (c.p.led?.hand !== hand) c.p.led = { hand, at: () => c.pole, bar: GRIP };
    c.p.lives = true;
  }

  private riders(tr: Train, i: number, q: Pose) {
    if (!this.g.settings.life || shut(tr, i)) return;
    const c = Math.cos(q.a), s = Math.sin(q.a), sp = Math.sin(q.p), me = this.mine?.tr === tr && this.mine.car === i ? this.mine : null, k = id(tr);
    const on = this.floor(tr, i, q);
    const at = (n: number, x: number, z: number, turn: number, who: number, mode: Person['mode']) => this.put((tr.key * 8 + i) * 100 + n, who, q.x + x * c + z * s, q.y + FLOOR + sp * x, q.z - x * s + z * c, q.a + turn - Math.PI / 2, mode, 0, on);
    SEATS.forEach(([x, z, f], j) => { if (me?.seat === j || !this.sits(tr, i, j)) return; const who = this.rider(k, i, j), n = beside(j); this.seat(at(j, x - 0.03, z, f, who, 'sit'), this.pastime(tr, i, j, who, n >= 0 && me?.seat !== n && this.sits(tr, i, n) && hash(k, i, Math.min(j, n) + 40) < 0.65)); });
    // One or two on their feet, but nobody where the player stands.
    STAND.forEach(([x, z], j) => { if (hash(k, i + 1, j + 80) < 0.11 * this.share && !(me && Math.hypot(x - me.x, z - me.z) < 0.9)) { const turn = facing(x, z, hash(k, i, j) < 0.6); this.hold(at(60 + j, x, z, turn, Math.floor(hash(k, i, j + 90) * 997), hash(k, i, j) < 0.6 && j % 2 ? 'phone' : 'stand'), x, z, turn); } });
  }
  private rider(k: number, i: number, j: number) { return Math.floor(hash(k, i, j + 50) * 997); }

  /** The floor of a car as long as the train moves. */
  private floor(tr: Train, i: number, q: Pose) {
    const k = (tr.key * 8 + i) * 100, dt = this.dt;
    let f = this.floors.get(k);
    if (f && this.beat - f.beat > 3) { this.floors.delete(k); f = undefined; }
    if (!f) { if (tr.halt >= 0) return null; if (this.floors.size > 60) this.floors.clear(); this.floors.set(k, (f = { x: 0, y: 0, z: 0, a: 0, fore: 0, side: 0, vf: 0, vs: 0, v: tr.v, turn: q.a, beat: this.beat })); }
    // Who stands in it is thrown back when it starts, ahead when it brakes, outward in a curve, and swings back when that is over.
    if (dt > 0) {
      const go = Math.max(-2, Math.min(2, (tr.v - f.v) / dt)), bend = Math.max(-1.6, Math.min(1.6, (tr.v * Math.atan2(Math.sin(q.a - f.turn), Math.cos(q.a - f.turn))) / dt)), n = Math.min(4, Math.ceil(dt * 60)), h = Math.min(dt, 0.1) / n, t = this.fleet.clock, shake = Math.min(1, tr.v / 11);
      for (let e = 0; e < n; e++) { f.vf += ((-0.055 * go - f.fore) * 26 - 3.4 * f.vf) * h; f.fore += f.vf * h; f.vs += ((0.055 * bend + 1.6 * sway(tr, i, t) + 0.012 * shake * Math.sin(t * 1.31 + i) - f.side) * 26 - 3.4 * f.vs) * h; f.side += f.vs * h; }
      f.v = tr.v; f.turn = q.a;
    }
    f.beat = this.beat;
    if (tr.halt >= 0 && Math.abs(f.fore) + Math.abs(f.side) + Math.abs(f.vf) + Math.abs(f.vs) < 0.006) { this.floors.delete(k); return null; }
    f.x = q.x; f.y = q.y; f.z = q.z; f.a = q.a;
    return f;
  }

  /** After all cars: people at the station nearby, then everything to the graphics card. */
  end(dt: number) {
    const { g } = this, cam = g.stage.camera.position;
    if ((this.slow -= dt) <= 0) {
      this.slow = 1.5;
      const q = g.stage.conditions, h = chicagoHour(q.time), t = g.live.data.weather?.temp, month = q.time.getUTCMonth();
      this.cold = q.snowCover > 0.05 || q.snow > 0 || (g.settings.season === 'live' && t !== undefined ? t < 48 : month >= 10 || month <= 2) ? 1 : 0;
      this.share = h >= 23 || h < 5 ? 0.35 : h >= 7 && h < 9.5 || h >= 16 && h < 18.5 ? 1.3 : 1;
      let best: Station | null = null, bd = 95;
      for (const s of this.stations) { const [x, z] = s.local(cam.x, cam.z), d = Math.hypot(Math.max(0, Math.abs(x) - 66), z); if (d < bd) { bd = d; best = s; } }
      if (best !== this.st) { this.st = best; this.walkers = this.walkers.filter((w) => w.state === 'ride' && w.tr); for (const w of this.walkers) w.off = 0; this.served.clear(); this.stood = null; if (best) this.fill(best); }
      for (const w of this.walkers) if (w.state === 'wait' && !w.bench) this.dodge(w, 0.3);
      if (this.st && this.stood !== this.st && this.st.benches.some((b) => b.length)) this.benched(this.st);
      for (const k of this.left.keys()) if (!this.fleet.list.some((tr) => tr.key === k)) this.left.delete(k);
    }
    if (!g.settings.life) this.walkers.length = 0;
    if (dt > 0) for (let k = this.walkers.length - 1; k >= 0; k--) { const w = this.walkers[k]; if (w.state === 'ride' && !this.ride(this.st, w, dt, cam)) this.walkers.splice(k, 1); }
    if (this.st && dt > 0) this.life(this.st, dt);
    for (const w of this.walkers) {
      const f = w.state === 'ride' && w.tr ? this.floors.get((w.tr.key * 8 + w.car) * 100) : undefined, on = f && f.beat === this.beat ? f : null, c = this.put(-w.who, w.as, w.x, w.y, w.z, w.yaw, w.mode, PACE, on, w.light), p = c?.p;
      if (!c || !p) continue;
      p.look = w.eye; p.over = w.state === 'wait' && !w.act ? w.over : null; p.lives = w.state === 'wait' && !w.act;
      const note = w.state === 'wait' || w.state === 'ride' ? this.g.passing.mind(p, dt, !!w.act, w.mode === 'phone') : null; if (note) { p.look = note.look; if (note.over && w.state === 'wait') p.over = note.over; }
      if (this.hail && w.state === 'wait' && w.act !== 'down' && Math.hypot(w.x - this.hail.x, w.z - this.hail.z) < 48 && this.hail.since > 0.9 * hash(w.who, 9, 1)) { p.look = this.hail; if (!w.act) { p.mode = 'stand'; p.over = hash(w.who, 9, 2) < 0.6 ? WAVE() : CHEER(); } }
      if (w.act === 'sit') { if (w.bench) { p.seat = BENCH; const m = (w.over ??= sitting(BENCHED[w.who % BENCHED.length], BENCH, hash(w.who, 2, 6))); p.motion = m; p.prop = HOLDS.get(m) ?? null; } else this.seat(c, this.pastime(w.tr!, w.car, w.seat, w.as, false)); } else { p.prop = null; p.motion = w.act === 'up' ? standUp(w.bench ? BENCH : SEAT) : w.act === 'down' ? sitDown(w.bench ? BENCH : SEAT) : null; if (w.act) p.seat = w.bench ? BENCH : SEAT; }
      if (w.state === 'ride' && w.grips) this.hold(c, w.cx, w.cz, w.turn); else p.led = null;
    }
    for (const [k, c] of this.cast) if (c.at !== this.beat) { c.p.hidden = true; this.free.push(c.p); this.cast.delete(k); }
    this.people.update(cam);
  }

  // ------------------------------------------------------- at the station --
  /** How many wait on one platform: some for every line that stops at it. */
  private crowd(st: Station, i: number) { const l = this.g.settings.life, p = st.plan.plats[i], lines = (p.lo !== undefined ? 1 : 0) + (p.hi !== undefined ? 1 : 0); return l === 0 ? 0 : this.share < 0.5 ? lines : lines * (this.share > 1 ? 3 : 2) + (l > 1 ? 2 : 1); }

  private fill(st: Station) { st.plan.plats.forEach((_, i) => { for (let k = 0; k < this.crowd(st, i); k++) { const w = this.waiter(st, i), p = w.path.pop()!; w.path = []; [w.x, w.y, w.z] = p; this.settle(st, w, true); } }); }

  /** Somebody new outside the station, on the way to a place on platform `i`. */
  private waiter(st: Station, i: number): Walker {
    const p = st.plan.plats[i], who = this.serial++, r = rnd(who * 7919 + 13), top = this.top(st, i), side = p.lo === undefined || (who % 2 === 1 && p.hi !== undefined) ? 1 : 0, mid = p.stop ?? (p.from + p.to) / 2, keep = (x: number) => Math.max(p.from + 6, Math.min(p.to - 6, x)), route = (side ? p.hi : p.lo)!;
    let spot = keep((top[0] + mid) / 2 + (r() - 0.5) * 56);
    for (let k = 0; k < 9 && this.walkers.some((w) => w.plat === i && w.state !== 'leave' && Math.abs(w.spot - spot) < 1.2); k++) spot = keep(spot + 3.1);
    // One in three has come with somebody who is there already.
    const mate = r() < 0.36 ? this.walkers.find((w) => w.plat === i && w.route === route && !w.mate && !w.bench && (w.state === 'wait' || w.state === 'walk') && keep(w.spot + 0.95) === w.spot + 0.95 && !this.walkers.some((o) => o !== w && o.plat === i && o.state !== 'leave' && Math.abs(o.spot - w.spot - 0.95) < 0.8)) ?? null : null;
    if (mate) spot = mate.spot + 0.95;
    // Another one would rather sit.
    const free = mate || r() > 0.55 ? [] : (st.benches[i] ?? []).filter((b) => Math.abs(st.local(b[0], b[2])[0] - spot) < 24 && this.facesOwn(st, i, route, b) && !this.walkers.some((w) => w.bench && Math.hypot(w.bench[0] - b[0], w.bench[2] - b[2]) < 0.6));
    const bench = free.length ? free[Math.floor(r() * free.length)] : null;
    const way = this.wayUp(st, i), [x, y, z] = way.shift()!;
    const w: Walker = { ...BLANK, who, mode: 'walk', x, y, z, state: 'walk', path: [...way, this.place(st, i, route, top[0], LANE), this.place(st, i, route, spot, LANE), this.place(st, i, route, spot, 1)], plat: i, route, spot, as: who, deep: 0 };
    w.deep = mate?.deep ?? 1 + hash(who, 4, 4) * 0.7; w.path[w.path.length - 1] = this.place(st, i, route, spot, w.deep);
    if (mate) { w.mate = mate; mate.mate = w; }
    if (bench) { const lx = st.local(bench[0], bench[2])[0], [fx, fz] = ahead(bench[3]), at = (d: number) => [bench[0] + fx * d, bench[1], bench[2] + fz * d]; w.bench = bench; w.spot = lx; w.path.splice(-2, 2, this.place(st, i, route, lx, LANE), at(0.62)); }
    this.walkers.push(w);
    return w;
  }

  /** Which way a bench looks: one with its back to the train that somebody waits for is no good. */
  private facesOwn(st: Station, i: number, route: number, b: [number, number, number, number]) { return Math.cos(b[3] - this.face(st, route, i)) > 0.5; }

  private settle(st: Station, w: Walker, now = false) {
    const r = hash(w.who, 3, 9), q = hash(w.who, 8, 2), look = this.face(st, w.route, w.plat);
    w.state = 'wait'; w.mode = 'stand'; w.over = null; w.to = look + (r - 0.5) * 0.9;
    if (w.bench) { const [fx, fz] = ahead(w.bench[3]); w.to = w.bench[3]; w.act = now ? 'sit' : 'down'; w.at = 0; if (now) { [w.x, w.y, w.z] = w.bench; w.yaw = w.to; } else { w.x = w.bench[0] + fx * 0.5; w.z = w.bench[2] + fz * 0.5; } return; }
    this.dodge(w, 0.3);
    const m = w.mate;
    if (m && m.state === 'wait' && Math.abs(m.y - w.y) < 0.5) {
      const d = Math.hypot(m.x - w.x, m.z - w.z), n = Math.floor(q * 3);
      if (d > 0.55 && d < 1.7) for (const [a, b, i] of [[m, w, 0], [w, m, 1]] as const) { const to = Math.atan2(a.x - b.x, a.z - b.z); a.to = look + Math.atan2(Math.sin(to - look), Math.cos(to - look)) * 0.62; a.over = together(chatting(n, i)); a.mode = 'stand'; a.eye = { x: b.x, y: b.y + 1.52, z: b.z }; } else w.mate = m.mate = null;
    }
    if (!w.over) { // a phone, crossed arms, a look at the watch or down the track; in winter most of them freeze
      const [ax, az] = st.world(1, 0), [bx, bz] = st.world(0, 0), way = Math.sin(look) * (az - bz) - Math.cos(look) * (ax - bx) > 0;
      if (this.cold && q < 0.6) w.over = STANDS.cold(); else if (r < 0.32) w.mode = 'phone'; else if (r < 0.46) w.mode = 'lean'; else if (r < 0.62) w.over = STANDS.wrist(); else if (r < 0.84) w.over = this.comesFrom(st, w.route) === way ? STANDS.peerRight() : STANDS.peerLeft();
    }
    if (now) w.yaw = w.to;
  }
  /** Whether the trains of a route come from where x is high. */
  private comesFrom(st: Station, route: number) { const l = this.fleet.lines[route], h = l?.halts.find((q) => q.id === st.plan.id); if (!h) return true; const p = l.at(Math.max(0, h.s - 40), { x: 0, y: 0, z: 0 }); return st.local(p.x, p.z)[0] > 0; }

  /** The benches of this station have appeared: some of those who wait have been sitting there, if nobody can have seen otherwise. A few of the others go there and sit down. */
  private stood: Station | null = null;
  private benched(st: Station) {
    this.stood = st;
    for (const w of this.walkers) {
      if (w.state !== 'wait' || w.mate || w.bench || hash(w.who, 5, 8) > 0.6) continue;
      const b = (st.benches[w.plat] ?? []).filter((q) => this.facesOwn(st, w.plat, w.route, q) && !this.walkers.some((o) => o.bench && Math.hypot(o.bench[0] - q[0], o.bench[2] - q[2]) < 0.6)).sort((a, c) => Math.hypot(a[0] - w.x, a[2] - w.z) - Math.hypot(c[0] - w.x, c[2] - w.z))[0], far = b ? Math.hypot(b[0] - w.x, b[2] - w.z) : 1e9;
      if (far > 24) continue;
      const seen = this.inView(w.x, w.y, w.z) || this.inView(b[0], b[1], b[2]); if (seen && (far > 12 || hash(w.who, 5, 9) > 0.35)) continue;
      const x = st.local(b[0], b[2])[0], [fx, fz] = ahead(b[3]); w.bench = b; w.spot = x;
      if (seen) { w.state = 'walk'; w.over = null; w.path = [this.place(st, w.plat, w.route, x, LANE), [b[0] + fx * 0.62, b[1], b[2] + fz * 0.62]]; } else this.settle(st, w, true);
    }
  }
  /** Can whoever plays see somebody at this place? Not behind the camera, nor so far off that a figure is a few pixels. */
  private inView(x: number, y: number, z: number) {
    const cam = this.g.stage.camera, p = cam.position, e = cam.matrixWorld.elements, dx = x - p.x, dy = y + 1 - p.y, dz = z - p.z, d = Math.hypot(dx, dy, dz), half = Math.atan(Math.hypot(1, cam.aspect) * Math.tan((cam.fov * Math.PI) / 360));
    return d < 3 || d < 90 && -(dx * e[8] + dy * e[9] + dz * e[10]) > (d - 1.5) * Math.cos(Math.min(1.5, half + 0.05));
  }
  /** Off the bench: from now on they stand in front of it. */
  private forward(w: Walker) { const [fx, fz] = ahead(w.bench![3]); w.mode = 'stand'; w.x = w.bench![0] + fx * FRONT; w.z = w.bench![2] + fz * FRONT; }
  /** Step out of posts, benches and walls. */
  private dodge(w: Walker, r: number) { const q = this.g.world.collision.resolve(w.x, w.z, w.y + 0.1, w.y + 1.7, r, 0.4); if (q.hx || q.hz) { w.x = q.x; w.z = q.z; } }

  /** World position beside one track of a platform, `deep` metres in from the edge. */
  private place(st: Station, i: number, route: number, x: number, deep: number) {
    const p = st.plan.plats[i], X = Math.max(p.from + 0.6, Math.min(p.to - 0.6, x)), [a, b] = st.span(p, X);
    for (const h of p.holes ?? []) if (X > h[0] - 1 && X < h[1] + 1) deep = Math.min(deep, (p.lo === route ? h[2] - a : b - h[3]) / 2); // halfway between the edge and a stair opening
    const z = p.lo === route ? Math.min(b - 0.3, a + deep) : Math.max(a + 0.3, b - deep), [wx, wz] = st.world(X, z);
    return [wx, st.height(p, X, z), wz];
  }
  /** Yaw that looks across the track. */
  private face(st: Station, route: number, i: number) { return st.yaw(0, st.plan.plats[i].lo === route ? -1 : 1); }

  /** The stair people use to a platform, and its flight that arrives there. */
  private stair(st: Station, i: number) { const s = st.plan.stairs.find((q) => q.to === i && !q.moving && q.up[q.up.length - 1][5] === 1)!; return { s, last: s.up.find((q) => q[5] === 1)! }; }
  private top(st: Station, i: number): [number, number] { const { last } = this.stair(st, i); return [last[3], last[4]]; }

  /** From the pavement to the head of the stairs. */
  wayUp(st: Station, i: number): number[][] {
    const { plan } = st, G = plan.floor, p = plan.plats[i], { s: main, last } = this.stair(st, i), P = st.height(p, last[3], last[4]), out: number[][] = [], put = (x: number, y: number, z: number) => { const [a, b] = st.world(x, z); out.push([a, y, b]); };
    for (const [x, z] of [plan.door, ...plan.walk[Math.min(i, plan.walk.length - 1)]]) { const [a, b] = st.world(x, z), indoors = [plan.house.box, ...plan.yard].some((q) => x > q[0] && x < q[1] && z > q[2] && z < q[3]); put(x, indoors ? G : this.g.world.floor(a, b, G + 0.5).y, z); }
    const flights = [...plan.stairs.filter((q) => q.up[0][2] === 0 && !q.moving && q.up[q.up.length - 1][5] !== 1).flatMap((q) => q.up), ...main.up.filter((f) => f[5] !== 1 || f === last)];
    // Between two flights people walk over the middle of the landing.
    flights.forEach((f, k) => { const l = Math.hypot(f[3] - f[0], f[4] - f[1]) / 0.9, ux = (f[3] - f[0]) / l, uz = (f[4] - f[1]) / l, y0 = G + (P - G) * f[2], y1 = G + (P - G) * f[5]; if (k) put(f[0] - ux, y0, f[1] - uz); put(f[0], y0, f[1]); put(f[3], y1, f[4]); if (f !== last) put(f[3] + ux, y1, f[4] + uz); });
    const [a, b] = st.span(p, last[3]);
    put(last[3] + Math.sign(Math.round((last[3] - last[0]) * 10)) * 0.9, P, Math.max(a + 0.4, Math.min(b - 0.4, last[4])));
    return out;
  }

  private life(st: Station, dt: number) {
    const W = this.walkers, P = this.g.player, cam = this.g.stage.camera.position, life = this.g.settings.life;
    if (!life) return;
    for (const w of W) if (!w.mate) w.eye = null;
    for (const tr of this.fleet.list) {
      const l = tr.line, n = tr.halt >= 0 ? tr.halt : l.next(tr.t);
      if (n < 0 || l.halts[n].id !== st.plan.id || l.halts[n].s - tr.s > 30) continue;
      const end = n === l.halts.length - 1, side = this.fleet.sideAt(l, n), i = st.platOf(l.index);
      // Some get up as the train comes in and stand by the doors.
      if (!this.served.has(tr.key)) {
        this.served.add(tr.key);
        const many = Math.round((life > 1 ? 1.5 : 1) * this.share * (end ? 5 : 2) * (0.6 + 0.8 * hash(id(tr), 5, 5)));
        let more = many;
        // In the cars close by those who sit or stand there get up. Farther off nobody sees where they come from.
        for (let car = 0; car < tr.cars; car++) {
          tr.line.car(Fleet.carAt(tr, car), Q); if (Math.hypot(Q.x - cam.x, Q.z - cam.z) > RIDERS || shut(tr, car) || car === tr.flat) continue;
          const own = this.mine?.tr === tr && this.mine.car === car;
          for (let n = own ? 2 : 1; n > 0 && W.length < 26; n--) this.rises(tr, car, side, i, n); more--;
        }
        for (let k = 0; k < more && W.length < 26; k++) { const car = Math.floor(hash(id(tr), k, 3) * tr.cars), x = hash(id(tr), k, 7) < 0.5 ? DOOR : -DOOR; tr.line.car(Fleet.carAt(tr, car), Q); if (Math.hypot(Q.x - cam.x, Q.z - cam.z) > RIDERS && !shut(tr, car) && car !== tr.flat && !W.some((w) => w.tr === tr && w.car === car && w.off === x)) W.push({ ...BLANK, who: this.serial, as: this.serial++, state: 'ride', plat: i, route: l.index, tr, car, cx: x, cz: side * 0.55, tx: x, tz: side * 0.55, off: x }); }
      }
      if (tr.halt < 0) { // here it comes: heads turn, one after the other, and whoever sits gets up
        const h = tr.line.at(tr.s + (tr.cars * 14.6) / 2, HEAD), far = l.halts[n].s - tr.s;
        for (const w of W) if (w.state === 'wait' && w.route === l.index) { if (!w.mate && far > 6) w.eye = { x: h.x, y: h.y + 2, z: h.z }; if (w.act === 'sit' && far < 26 - 14 * hash(w.who, 6, 1)) { w.act = 'up'; w.at = 0; this.forward(w); } }
      }
      if (tr.halt < 0 || tr.open < 0.8) continue;
      const left = closing(l.halts[n], tr.t);
      if (!end && left > 3) for (const w of W) if (w.state === 'wait' && w.plat === i && w.route === l.index) {
        if (w.act) { if (w.act === 'sit') { w.act = 'up'; w.at = 0; this.forward(w); } continue; }
        let best = 0, bd = 1e9;
        for (let d = 0; d < tr.cars * 2; d++) { if (shut(tr, d >> 1) || d >> 1 === tr.flat) continue; const q = this.door(tr, d >> 1, d & 1 ? DOOR : -DOOR), e = Math.hypot(q[0] - w.x, q[2] - w.z); if (e < bd) { bd = e; best = d; } }
        if (bd / PACE > left - 1.2) continue;
        w.tr = tr; w.car = best >> 1; w.cx = best & 1 ? DOOR : -DOOR; w.state = 'board'; w.over = null; w.eye = null; if (w.mate) { w.mate.mate = null; w.mate.over = null; w.mate = null; } w.path = [this.door(tr, w.car, w.cx)];
      }
    }
    if (this.served.size > 30) this.served.clear();
    for (let k = W.length - 1; k >= 0; k--) {
      const w = W[k];
      if (w.state === 'ride') continue;
      if (w.state === 'wait') {
        w.yaw = turn(w.yaw, w.to, dt * 3.5); w.at += dt;
        if (w.act === 'down') { if (Math.abs(Math.sin((w.yaw - w.to) / 2)) > 0.12) w.at = 0; const [fx, fz] = ahead(w.to), d = 0.5 - (0.5 - FRONT) * ease(w.at / 0.4); w.x = w.bench![0] + fx * d; w.z = w.bench![2] + fz * d; if (w.at >= 1.8) { w.act = 'sit'; [w.x, w.y, w.z] = w.bench!; } } else if (w.act === 'up' && w.at >= 1.4) { w.act = ''; w.over = null; w.path = [this.place(st, w.plat, w.route, w.spot, 1.05)]; w.bench = null; w.state = 'walk'; w.squeeze = 1.2; }
        continue;
      }
      if (w.state === 'rest') { if (Math.hypot(w.x - cam.x, w.z - cam.z) > 20) W.splice(k, 1); continue; }
      const t = w.path[0];
      if (t) {
        const dx = t[0] - w.x, dz = t[2] - w.z, d = Math.hypot(dx, dz), step = PACE * dt * (w.state === 'board' ? 1.25 : Math.abs(t[1] - w.y) > 0.3 * d && d > 0.2 ? 0.6 : 1) /* stairs one step after the other */, px = P.x - w.x, pz = P.z - w.z, pd = Math.hypot(px, pz);
        // Stop for a moment rather than walk through the player.
        if (pd < 0.75 && Math.abs(P.y - w.y) < 1.5 && px * dx + pz * dz > 0 && (w.held += dt) < 2.5) { w.mode = 'stand'; continue; }
        if (pd > 1.2) w.held = 0;
        w.mode = 'walk';
        if (d <= step) { [w.x, w.y, w.z] = t; w.path.shift(); w.best = 1e9; w.lost = 0; } else {
          w.x += (dx / d) * step; w.z += (dz / d) * step; w.y += ((t[1] - w.y) * step) / d; w.yaw = turn(w.yaw, Math.atan2(-dx, -dz), dt * 9);
          // Aside for others on the way, but not off the platform.
          if (d > 1 && w.squeeze <= 0) for (const o of W) {
            const ox = o.x - w.x, oz = o.z - w.z, ahead = (ox * dx + oz * dz) / d, aside = (ox * dz - oz * dx) / d;
            if (o === w || ahead < -0.1 || ahead > 0.9 || Math.abs(aside) > 0.5 || Math.abs(o.y - w.y) > 1 || o.state === 'ride') continue;
            const k = (aside > 0 ? -0.8 : 0.8) * step, x = w.x + (dz / d) * k, z = w.z - (dx / d) * k, p = st.plan.plats[w.plat], [lx, lz] = st.local(x, z), [a, b] = st.span(p, lx);
            if (w.y < st.plan.floor + 3 || (lz > a + 0.35 && lz < b - 0.35)) { w.x = x; w.z = z; }
          }
          // Around whatever stands in the way; through it if there is no way around.
          if (d < w.best - 0.02) { w.best = d; w.lost = 0; } else if ((w.lost += dt) > 0.8) { w.squeeze = 2; w.lost = 0; }
          if ((w.squeeze -= dt) <= 0) this.dodge(w, 0.24);
        }
      } else if (w.state === 'walk') this.settle(st, w);
      else if (w.state === 'leave') { w.state = 'rest'; w.mode = 'phone'; w.over = null; this.dodge(w, 0.35); }
      else { // through the door, then a step further in
        const tr = w.tr!, z = tr.side;
        if (tr.open < 0.3) { w.state = 'walk'; w.tr = null; w.path = [this.place(st, w.plat, w.route, w.spot, 1.05)]; continue; }
        w.state = 'ride'; w.cz = (EDGE + 0.7) * z; w.off = 0; w.act = ''; w.grips = false; this.settleIn(tr, w);
      }
    }
    // New people come up the stairs now and then, unless the player would see them appear.
    if ((this.more -= dt) <= 0) {
      this.more = 6 / this.share;
      const i = Math.floor(Math.random() * st.plan.plats.length), [x, z] = st.world(...st.plan.door);
      if (Math.hypot(x - cam.x, z - cam.z) > 16 && W.length < 24 && W.filter((w) => w.plat === i && (w.state === 'wait' || w.state === 'walk')).length < this.crowd(st, i)) this.waiter(st, i);
    }
  }

  /** A place in the car for somebody who has just come in: a seat, or something to hold on to. */
  private settleIn(tr: Train, w: Walker) {
    const z = Math.sign(w.cz), me = this.mine?.tr === tr && this.mine.car === w.car ? this.mine : null, taken = (j: number) => me?.seat === j || this.seated(tr, w.car, j);
    if (hash(w.who, 7, 7) < 0.62) {
      const free = SEATS.map((_, j) => j).filter((j) => { const n = beside(j); return !taken(j) && (n < 0 || !taken(n) || j % 2 === 1) && !(me && me.seat < 0 && Math.hypot(before(j)[0] - me.x, before(j)[1] - me.z) < 0.9); }).sort((a, b) => Math.abs(SEATS[a][0] - w.cx) - Math.abs(SEATS[b][0] - w.cx)), j = free[Math.min(free.length - 1, Math.floor(hash(w.who, 9, 7) * 4))];
      if (j !== undefined) { const [x, y] = before(j), s = Math.sign(SEATS[j][1]); w.seat = j; w.light = true; w.tx = x; w.tz = y; w.via = [[w.cx, 0.62 * z], [w.cx * 0.97, 0.1 * z]]; if (Math.abs(x - w.cx) > 0.5) w.via.push([x, 0.08 * s]); return; }
    }
    const at = STAND.filter(([x, q], j) => hash(id(tr), w.car + 1, j + 80) >= 0.11 * this.share && !(me && Math.hypot(x - me.x, q - me.z) < 0.7) && !this.walkers.some((o) => o !== w && o.state === 'ride' && o.tr === tr && o.car === w.car && Math.hypot(o.tx - x, o.tz - q) < 0.4)).sort((a, b) => Math.abs(a[0] - w.cx) - Math.abs(b[0] - w.cx))[0] ?? [w.cx, 0];
    w.tx = at[0]; w.tz = at[1]; w.via = [[w.cx, 0.62 * z]];
  }

  /** Somebody in this car gets off at the coming stop: one who has a seat, by preference, and the one at the aisle before the one by the window. */
  private rises(tr: Train, car: number, side: number, plat: number, n: number) {
    const W = this.walkers, k = id(tr), me = this.mine?.tr === tr && this.mine.car === car ? this.mine.seat : -1, route = tr.line.index, go = (w: Walker, x: number) => { w.off = x < 0 ? -DOOR : DOOR; w.plat = plat; w.route = route; w.wake = 0.4 + 2.6 * hash(w.who, 3, 3) + n; w.tx = w.off + (W.some((o) => o !== w && o.tr === tr && o.car === car && o.off === w.off) ? 0.5 * Math.sign(-w.off) : 0); w.tz = side * 0.5; };
    const came = W.find((w) => w.state === 'ride' && w.tr === tr && w.car === car && !w.off && w.act !== 'down' && !w.via.length && hash(w.who, tr.line.next(tr.t), 4) < 0.4);
    if (came) { came.grips = false; came.via = []; go(came, came.cx); return; }
    const list = SEATS.map((_, j) => j).filter((j) => { const b = beside(j); return j !== me && this.sits(tr, car, j) && (b < 0 || j % 2 === 1 || (b !== me && !this.seated(tr, car, b))); });
    if (!list.length) return;
    const j = list[Math.floor(hash(k, car, tr.line.next(tr.t) + n * 7) * list.length)], as = this.rider(k, car, j), who = this.serial++, w: Walker = { ...BLANK, who, as, light: true, state: 'ride', mode: 'sit', act: 'sit', seat: j, tr, car, cx: SEATS[j][0] - 0.03, cz: SEATS[j][1] };
    let gone = this.left.get(tr.key); if (!gone) this.left.set(tr.key, (gone = new Set())); gone.add(car * 100 + j);
    const key = (tr.key * 8 + car) * 100 + j, c = this.cast.get(key); if (c) { this.cast.delete(key); this.cast.set(-who, c); } // the same figure, or they would begin anew
    w.turn = SEATS[j][2]; w.yaw = Q.a - Math.PI / 2 + w.turn; [w.x, w.z] = this.world(w.cx, w.cz); w.y = Q.y + FLOOR + Math.sin(Q.p) * w.cx; // where they are already
    go(w, w.cx); W.push(w);
  }

  /** Someone in a car: gets up, walks to their place in it, sits down, or gets out when it is their stop. False when they are out of sight. */
  private ride(st: Station | null, w: Walker, dt: number, cam: { x: number; z: number }) {
    const tr = w.tr!;
    if (!this.fleet.list.includes(tr) || w.car >= tr.cars) return false;
    tr.line.car(Fleet.carAt(tr, w.car), Q);
    const floor = () => { [w.x, w.z] = this.world(w.cx, w.cz); w.y = Q.y + FLOOR + Math.sin(Q.p) * w.cx; w.yaw = Q.a - Math.PI / 2 + w.turn; return Math.hypot(w.x - cam.x, w.z - cam.z) < 60; };
    if (w.act) {
      const [sx, sz, f] = SEATS[w.seat]; w.turn = f; w.at += dt;
      if (w.act === 'sit') { w.cx = sx - 0.03; w.cz = sz; w.mode = 'sit'; if (w.off && (w.wake -= dt) <= 0) { w.act = 'up'; w.at = 0; } }
      if (w.act === 'down' && w.at >= 1.8) { w.act = 'sit'; w.cx = sx - 0.03; w.cz = sz; }
      if (w.act === 'up') { w.mode = 'stand'; [w.cx, w.cz] = before(w.seat); if (w.at >= 1.4) { w.via = [[w.cx, 0.08 * Math.sign(sz)]]; w.act = ''; w.seat = -1; } }
      return floor();
    }
    if (st && w.off && tr.halt >= 0 && tr.open > 0.85) {
      floor(); w.y = Q.y + FLOOR;
      const i = w.plat, x = st.local(...this.world(w.off, 0))[0], r = hash(w.who, 1, 1), [dx, dz] = st.plan.door, [ex, ez] = st.world(dx, dz + (Math.sign(dz) || 1) * (1 + r * 5));
      w.state = 'leave'; w.mode = 'walk'; w.tr = null; w.grips = false; w.light = false; w.via = [];
      w.path = [this.door(tr, w.car, w.off), this.place(st, i, w.route, x, LANE), this.place(st, i, w.route, this.top(st, i)[0], LANE), ...this.wayUp(st, i).reverse(), [ex, this.g.world.surface(ex, ez).y, ez]];
      return true;
    }
    const [tx, tz] = w.via[0] ?? [w.tx, w.tz], dx = tx - w.cx, dz = tz - w.cz, d = Math.hypot(dx, dz), step = PACE * 0.8 * dt;
    if (d > 0.03) { const f = Math.min(1, step / d); w.cx += dx * f; w.cz += dz * f; w.mode = 'walk'; w.turn = turn(w.turn, Math.atan2(-dz, dx), dt * 7); if (f >= 1) w.via.shift(); } else if (w.via.length) w.via.shift(); else if (w.seat >= 0) { // round, and down
      const f = SEATS[w.seat][2]; w.mode = 'stand'; w.turn = turn(w.turn, f, dt * 5); if (Math.abs(Math.sin((w.turn - f) / 2)) < 0.05) { w.act = 'down'; w.at = 0; }
    } else { const by = w.off ? null : facing(w.cx, w.cz, hash(w.who, 2, 2) < 0.6); w.mode = !w.off && hash(w.who, 2, 2) < 0.4 ? 'phone' : 'stand'; w.turn = turn(w.turn, by ?? (-Math.PI / 2) * Math.sign(w.tz), dt * 4); w.grips = by !== null || Math.hypot(nearest(w.cx, w.cz)[0] - w.cx, nearest(w.cx, w.cz)[1] - w.cz) < 0.62; }
    if (w.mode === 'walk') w.grips = false;
    return floor();
  }
  /** From the frame of the car in Q to the world. */
  private world(x: number, z: number): [number, number] { const c = Math.cos(Q.a), s = Math.sin(Q.a); return [Q.x + x * c + z * s, Q.z - x * s + z * c]; }

  /** The spot on the platform in front of a door of a standing train. */
  private door(tr: Train, car: number, x: number): number[] { tr.line.car(Fleet.carAt(tr, car), Q); const [X, Z] = this.world(x, (EDGE + 0.7) * tr.side); return [X, Q.y + FLOOR, Z]; }
}

const HEAD: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 };
const ahead = (yaw: number): [number, number] => [-Math.sin(yaw), -Math.cos(yaw)];
/** How far from the edge people walk along a platform. */
const LANE = 0.85;
const BLANK: Walker = { who: 0, mode: 'stand', x: 0, y: -99, z: 0, yaw: 0, state: 'wait', path: [], plat: 0, route: 0, spot: 0, tr: null, car: 0, cx: 0, cz: 0, tx: 0, tz: 0, off: 0, held: 0, best: 1e9, lost: 0, squeeze: 0, as: 0, light: false, seat: -1, bench: null, act: '', at: 0, wake: 0, via: [], deep: 1, over: null, eye: null, to: 0, mate: null, turn: 0, grips: false };
const turn = (a: number, b: number, k: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, k); };
const Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 };
