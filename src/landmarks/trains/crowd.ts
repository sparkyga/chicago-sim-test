import { chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import { People, WEAR, folk, type Folk, type Person } from '../../render/people';
import { DOOR, SEATS, STAND } from './car';
import { Fleet, type Train } from './fleet';
import { closing, EDGE, FLOOR, type Pose } from './line';
import type { Station } from './station';

/** Figures at most, metres within which passengers are drawn, walking speed. */
const MAX = 84, RIDERS = 27, PACE = 1.35;
const hash = (a: number, b: number, c: number) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Repeatable random numbers, so the same people sit in the same train every time it is looked at. */
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** Number of a train for the hash. */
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
}

/** Passengers in the cars nearby and a few people on the platforms. Nobody is kept anywhere else. */
export class Crowd {
  readonly people = new People(MAX, 58, 7);
  /** Figures that nobody has at the moment, and who has the others: by a number that stays with them, so that nobody turns into somebody else when a train comes in. */
  private free: Person[] = []; private cast = new Map<number, { p: Person; at: number }>(); private beat = 0;
  /** The cars nearby that move, for the feet of those who stand in them. */
  private floors = new Map<number, { x: number; y: number; z: number; a: number }>();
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
    for (let i = 0; i < 60; i++) { const a = folk(r), b = folk(r, { cold: true }); this.looks[0].push(a); this.looks[1].push(b); this.looks[2].push(light(a)); this.looks[3].push(light(b)); }
    for (let i = 0; i < MAX; i++) this.free.push(this.people.add({ x: 0, y: -99, z: 0, folk: this.looks[0][0], phase: r(), hidden: true }));
    for (const m of this.people.root.children) m.castShadow = false;
    fleet.onCar.push((tr, i, q, d) => { if (d < RIDERS) this.riders(tr, i, q); });
    g.stage.scene.add(this.people.root);
  }

  /** Is there a passenger on this seat? */
  seated(tr: Train, car: number, seat: number) { return this.g.settings.life > 0 && hash(id(tr), car + 1, seat + 1) < 0.17 * this.share; }

  begin() { this.beat++; }

  private put(key: number, who: number, x: number, y: number, z: number, yaw: number, mode: Person['mode'], speed = 0, on: Person['on'] = null) {
    let c = this.cast.get(key);
    if (!c) { const p = this.free.pop(); if (!p) return; this.cast.set(key, (c = { p, at: 0 })); }
    const p = c.p;
    c.at = this.beat; p.on = on; p.x = x; p.y = y; p.z = z; p.yaw = yaw; p.mode = mode; p.speed = speed; p.hidden = false; p.phase = (who * 0.617) % 1; p.scale = 0.94 + ((who * 7) % 11) * 0.01;
    p.folk = this.looks[this.cold + (mode === 'sit' ? 2 : 0)][who % 60];
  }

  private riders(tr: Train, i: number, q: Pose) {
    if (!this.g.settings.life) return;
    const c = Math.cos(q.a), s = Math.sin(q.a), sp = Math.sin(q.p), me = this.mine?.tr === tr && this.mine.car === i ? this.mine : null, k = id(tr);
    const on = this.floor(tr, i, q);
    const at = (n: number, x: number, z: number, turn: number, who: number, mode: Person['mode']) => this.put((k * 8 + i) * 100 + n, who, q.x + x * c + z * s, q.y + FLOOR + sp * x, q.z - x * s + z * c, q.a + turn - Math.PI / 2, mode, 0, on);
    SEATS.forEach(([x, z, f], j) => { if (me?.seat !== j && this.seated(tr, i, j)) at(j, x - 0.03, z, f, Math.floor(hash(k, i, j + 50) * 997), 'sit'); });
    // One or two on their feet, but nobody where the player stands.
    STAND.forEach(([x, z], j) => { if (hash(k, i + 1, j + 80) < 0.11 * this.share && !(me && Math.hypot(x - me.x, z - me.z) < 0.9)) at(60 + j, x, z, hash(k, i, j) * 6.28, Math.floor(hash(k, i, j + 90) * 997), j % 2 ? 'phone' : 'stand'); });
  }

  /** The floor of a car as long as the train moves. */
  private floor(tr: Train, i: number, q: Pose) {
    const k = (id(tr) * 8 + i) * 100;
    if (tr.halt >= 0) { this.floors.delete(k); return null; }
    let f = this.floors.get(k);
    if (!f) { if (this.floors.size > 60) this.floors.clear(); this.floors.set(k, (f = { x: 0, y: 0, z: 0, a: 0 })); }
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
      if (best !== this.st) { this.st = best; this.walkers.length = 0; this.served.clear(); if (best) this.fill(best); }
      for (const w of this.walkers) if (w.state === 'wait') this.dodge(w, 0.3);
    }
    if (this.st && dt > 0) this.life(this.st, dt);
    for (const w of this.walkers) this.put(-w.who, w.who, w.x, w.y, w.z, w.yaw, w.mode, PACE, w.state === 'ride' && w.tr ? this.floors.get((id(w.tr) * 8 + w.car) * 100) ?? null : null);
    for (const [k, c] of this.cast) if (c.at !== this.beat) { c.p.hidden = true; this.free.push(c.p); this.cast.delete(k); }
    this.people.update(cam);
  }

  // ------------------------------------------------------- at the station --
  /** How many wait on one platform: some for every line that stops at it. */
  private crowd(st: Station, i: number) { const l = this.g.settings.life, p = st.plan.plats[i], lines = (p.lo !== undefined ? 1 : 0) + (p.hi !== undefined ? 1 : 0); return l === 0 ? 0 : this.share < 0.5 ? lines : lines * (this.share > 1 ? 3 : 2) + (l > 1 ? 2 : 1); }

  private fill(st: Station) { st.plan.plats.forEach((_, i) => { for (let k = 0; k < this.crowd(st, i); k++) { const w = this.waiter(st, i), p = w.path.pop()!; w.path = []; [w.x, w.y, w.z] = p; this.settle(st, w); } }); }

  /** Somebody new outside the station, on the way to a place on platform `i`. */
  private waiter(st: Station, i: number): Walker {
    const p = st.plan.plats[i], who = this.serial++, r = rnd(who * 7919 + 13), top = this.top(st, i), side = p.lo === undefined || (who % 2 === 1 && p.hi !== undefined) ? 1 : 0, mid = p.stop ?? (p.from + p.to) / 2, keep = (x: number) => Math.max(p.from + 6, Math.min(p.to - 6, x)), route = (side ? p.hi : p.lo)!;
    let spot = keep((top[0] + mid) / 2 + (r() - 0.5) * 56);
    for (let k = 0; k < 9 && this.walkers.some((w) => w.plat === i && w.state !== 'leave' && Math.abs(w.spot - spot) < 1.2); k++) spot = keep(spot + 3.1);
    const way = this.wayUp(st, i), [x, y, z] = way.shift()!;
    const w: Walker = { ...BLANK, who, mode: 'walk', x, y, z, state: 'walk', path: [...way, this.place(st, i, route, top[0], LANE), this.place(st, i, route, spot, LANE), this.place(st, i, route, spot, 1 + r() * 0.7)], plat: i, route, spot };
    this.walkers.push(w);
    return w;
  }

  private settle(st: Station, w: Walker) { const r = hash(w.who, 3, 9); w.state = 'wait'; w.yaw = this.face(st, w.route, w.plat) + (r - 0.5) * 0.9; w.mode = r < 0.35 ? 'phone' : r < 0.5 ? 'lean' : 'stand'; this.dodge(w, 0.3); }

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
    if (!life) { W.length = 0; return; }
    for (const tr of this.fleet.list) {
      const l = tr.line, n = tr.halt >= 0 ? tr.halt : l.next(tr.t);
      if (n < 0 || l.halts[n].id !== st.plan.id || l.halts[n].s - tr.s > 30) continue;
      const end = n === l.halts.length - 1, side = this.fleet.sideAt(l, n), i = st.platOf(l.index);
      // Some get up as the train comes in and stand by the doors.
      if (!this.served.has(tr.key)) {
        this.served.add(tr.key);
        const many = Math.round((life > 1 ? 1.5 : 1) * this.share * (end ? 5 : 2) * (0.6 + 0.8 * hash(id(tr), 5, 5)));
        for (let k = 0; k < many && W.length < 26; k++) { const car = Math.floor(hash(id(tr), k, 3) * tr.cars), x = hash(id(tr), k, 7) < 0.5 ? DOOR : -DOOR; if (!W.some((w) => w.tr === tr && w.car === car && w.off === x)) W.push({ ...BLANK, who: this.serial++, state: 'ride', plat: i, route: l.index, tr, car, cx: x, cz: side * 0.55, tx: x, tz: side * 0.55, off: x }); }
      }
      if (tr.halt < 0 || tr.open < 0.8) continue;
      const left = closing(l.halts[n], tr.t);
      if (!end && left > 3) for (const w of W) if (w.state === 'wait' && w.plat === i && w.route === l.index) {
        let best = 0, bd = 1e9;
        for (let d = 0; d < tr.cars * 2; d++) { const q = this.door(tr, d >> 1, d & 1 ? DOOR : -DOOR), e = Math.hypot(q[0] - w.x, q[2] - w.z); if (e < bd) { bd = e; best = d; } }
        if (bd / PACE > left - 1.2) continue;
        w.tr = tr; w.car = best >> 1; w.cx = best & 1 ? DOOR : -DOOR; w.state = 'board'; w.path = [this.door(tr, w.car, w.cx)];
      }
    }
    if (this.served.size > 30) this.served.clear();
    for (let k = W.length - 1; k >= 0; k--) {
      const w = W[k];
      if (w.state === 'ride') { if (!this.ride(st, w, dt, cam)) W.splice(k, 1); continue; }
      if (w.state === 'wait') continue;
      if (w.state === 'rest') { if (Math.hypot(w.x - cam.x, w.z - cam.z) > 20) W.splice(k, 1); continue; }
      const t = w.path[0];
      if (t) {
        const dx = t[0] - w.x, dz = t[2] - w.z, d = Math.hypot(dx, dz), step = PACE * dt * (w.state === 'board' ? 1.25 : 1), px = P.x - w.x, pz = P.z - w.z, pd = Math.hypot(px, pz);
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
      else if (w.state === 'leave') { w.state = 'rest'; w.mode = 'phone'; this.dodge(w, 0.35); }
      else { // through the door, then a step further in
        const tr = w.tr!, z = tr.side;
        if (tr.open < 0.3) { w.state = 'walk'; w.tr = null; w.path = [this.place(st, w.plat, w.route, w.spot, 1.05)]; continue; }
        const free = STAND.filter((_, j) => hash(id(tr), w.car + 1, j + 80) >= 0.11 * this.share && !W.some((o) => o.state === 'ride' && o.tr === tr && o.car === w.car && Math.hypot(o.tx - STAND[j][0], o.tz - STAND[j][1]) < 0.4)).sort((a, b) => Math.abs(a[0] - w.cx) - Math.abs(b[0] - w.cx))[0] ?? [w.cx, 0];
        w.state = 'ride'; w.cz = (EDGE + 0.7) * z; w.tx = free[0]; w.tz = free[1]; w.off = 0;
      }
    }
    // New people come up the stairs now and then, unless the player would see them appear.
    if ((this.more -= dt) <= 0) {
      this.more = 6 / this.share;
      const i = Math.floor(Math.random() * st.plan.plats.length), [x, z] = st.world(...st.plan.door);
      if (Math.hypot(x - cam.x, z - cam.z) > 16 && W.length < 24 && W.filter((w) => w.plat === i && (w.state === 'wait' || w.state === 'walk')).length < this.crowd(st, i)) this.waiter(st, i);
    }
  }

  /** Someone in a car: walks to their place in it, or out when it is their stop. False when they are out of sight. */
  private ride(st: Station, w: Walker, dt: number, cam: { x: number; z: number }) {
    const tr = w.tr!;
    if (!this.fleet.list.includes(tr) || w.car >= tr.cars) return false;
    tr.line.car(Fleet.carAt(tr, w.car), Q);
    const c = Math.cos(Q.a), s = Math.sin(Q.a);
    if (w.off && tr.halt >= 0 && tr.open > 0.85) {
      [w.x, w.z] = this.world(w.cx, w.cz); w.y = Q.y + FLOOR;
      const i = w.plat, x = st.local(...this.world(w.off, 0))[0], r = hash(w.who, 1, 1), [dx, dz] = st.plan.door, [ex, ez] = st.world(dx, dz + (Math.sign(dz) || 1) * (1 + r * 5));
      w.state = 'leave'; w.mode = 'walk'; w.tr = null;
      w.path = [this.door(tr, w.car, w.off), this.place(st, i, w.route, x, LANE), this.place(st, i, w.route, this.top(st, i)[0], LANE), ...this.wayUp(st, i).reverse(), [ex, this.g.world.surface(ex, ez).y, ez]];
      return true;
    }
    const dx = w.tx - w.cx, dz = w.tz - w.cz, d = Math.hypot(dx, dz), step = PACE * dt;
    if (d > 0.03) { const f = Math.min(1, step / d); w.cx += dx * f; w.cz += dz * f; w.mode = 'walk'; w.yaw = turn(w.yaw, Math.atan2(-(dx * c + dz * s), -(-dx * s + dz * c)), dt * 9); } else { w.mode = w.off ? 'stand' : 'phone'; w.yaw = turn(w.yaw, Q.a - Math.PI / 2 + (w.off ? (-Math.PI / 2) * Math.sign(w.tz) : hash(w.who, 2, 2) * 6.28), dt * 4); }
    [w.x, w.z] = this.world(w.cx, w.cz);
    w.y = Q.y + FLOOR + Math.sin(Q.p) * w.cx;
    return Math.hypot(w.x - cam.x, w.z - cam.z) < 60;
  }
  /** From the frame of the car in Q to the world. */
  private world(x: number, z: number): [number, number] { const c = Math.cos(Q.a), s = Math.sin(Q.a); return [Q.x + x * c + z * s, Q.z - x * s + z * c]; }

  /** The spot on the platform in front of a door of a standing train. */
  private door(tr: Train, car: number, x: number): number[] { tr.line.car(Fleet.carAt(tr, car), Q); const [X, Z] = this.world(x, (EDGE + 0.7) * tr.side); return [X, Q.y + FLOOR, Z]; }
}

/** How far from the edge people walk along a platform. */
const LANE = 0.85;
const BLANK: Walker = { who: 0, mode: 'stand', x: 0, y: -99, z: 0, yaw: 0, state: 'wait', path: [], plat: 0, route: 0, spot: 0, tr: null, car: 0, cx: 0, cz: 0, tx: 0, tz: 0, off: 0, held: 0, best: 1e9, lost: 0, squeeze: 0 };
const turn = (a: number, b: number, k: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2; return a + d * Math.min(1, k); };
const Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 };
