import { audio } from '../../core/audio';
import { chicagoDay, chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import type { Prism } from '../../world/collision';
import { CARS, FADED, OLD, PAINT } from '../../world/palette';
import { Fleet, RIDER } from './cars';
import { BARS, CLOSED, HALTS, shutIn, type Shut } from './closed';
import { cold, report } from './cold';
import { BIKE, FAST, Net, THROUGH, WALK, at, type BusStop } from './net';
import { pave } from './plates';
import { JOBS } from './rigs';
import { Service } from './service';
import { gantries, NameSigns } from './signs';
import { BUS, CYCLE, SEDAN, SUV, TAXI, Traffic, VAN, type Car, type Obstacle } from './traffic';
import { FAR, IN_THE_WAY, Walkers, type You } from './walkers';

/** Cars live within REACH metres of the player, on fast roads within WIDE metres, and are gone EDGE metres farther out. */
const REACH = 330, WIDE = 470, EDGE = 48;
/** At most this many on the fast roads, and on phones. */
const STREAM = 150, STREAM_PHONE = 60;
/** Wrigley Field. */
const PARK: [number, number] = [-330, -3120];
/** By the hour: how busy the streets are, how many cars there are on a kilometre of a fast lane, and how fast those go. On weekdays, then on weekends. */
const DAY: [until: number, streets: number, fast: number, flow: number][][] = [
  [[5, 0.3, 3, 1], [6.3, 0.6, 10, 0.98], [9.5, 1.2, 21, 0.6], [14.5, 1, 14, 0.88], [18.8, 1.25, 23, 0.55], [21, 0.9, 13, 0.92], [23, 0.65, 8, 0.97], [24, 0.45, 5, 1]],
  [[2, 0.5, 6, 1], [6.5, 0.25, 3, 1], [9.5, 0.6, 8, 0.97], [12, 1, 13, 0.9], [19, 1.1, 16, 0.84], [23, 0.95, 11, 0.93], [24, 0.7, 8, 0.97]],
];

/** What is on the road apart from delivery vans and taxis: share, kind, body (render/bodies.ts). Half of it are crossovers and sport utilities, one in six is old. */
const MIX: [number, number, number][] = [[0.18, SEDAN, 0], [0.1, SEDAN, 6], [0.21, SUV, 1], [0.08, SUV, 2], [0.1, SUV, 8], [0.08, SUV, 9], [0.025, SUV, 11], [0.045, SEDAN, 10], [0.08, SUV, 3], [0.035, VAN, 4], [0.065, SUV, 7]];

/** Traffic and people on foot around the player: how many, where they come from, and what the player notices of them. */
export class StreetLife {
  net: Net | null = null;
  /** Called with the lanes once they are loaded, before the first car. */
  readonly onNet: ((n: Net) => void)[] = [];
  traffic: Traffic | null = null;
  /** Vehicles that somebody else drives, such as a bus in a show: drawn with all others, and nothing more. Their `track` is -1. */
  readonly visitors: Car[] = [];
  walkers: Walkers | null = null;
  /** Who works in the streets: plows, police, the fire engine, the garbage truck. */
  service: Service | null = null;
  private fleet: Fleet | null = null;
  private names: NameSigns | null = null;
  /** Lanes near the player with their share of the traffic, as running totals: streets, then bicycles. */
  private lanes: { track: Int32Array; sum: Float64Array; n: number }[] = [0, 1].map(() => ({ track: new Int32Array(0), sum: new Float64Array(0), n: 0 }));
  private size = [0, 0];
  private want = [0, 0];
  /** Pieces of fast lanes within reach, from a to b, whether cars come in at a or leave at b, and the space the next one at either end keeps. */
  private streams: { track: number; a: number; b: number; from: boolean; to: boolean; gap: [number, number] }[] = [];
  private turn = 0;
  /** Metres between two cars of a fast lane. */
  private space = 70;
  private kept = new Map<number, [number, number]>();
  private at: [number, number] = [1e9, 1e9];
  private last: [number, number] = [1e9, 1e9];
  private sinceLook = 0;
  private level = -1;
  private hour = 12; private cold = false;
  private boxes = new Map<Car, Prism>(); private solid = new Set<Prism>(); private bodies = new Set<Prism>();
  /** The player has just come here: people may stand where they can be seen. */
  private jumped = false;
  private quiet = 0;
  private rumble = 0;
  private passed = new WeakMap<Car, number>();
  private pool: Obstacle[] = [];
  /** Sidewalks near the player with running totals of how busy they are, and how many people should be about. */
  private paths = { walk: [] as number[], sum: [] as number[], total: 0 };
  /** 1 around the ballpark in the hours before and after a game. */
  private game = 0;
  private crowd = 0; private mood = 1; private luck = 0.5; private moodT = 0;
  /** People there should be on foot right now. */
  private get few() { return Math.floor(0.93 * this.crowd * (0.72 + 0.43 * (this.mood - 0.65)) + this.luck); } // one in fourteen less than one would count: there are groups of three among them
  private you: You = { x: 0, y: 0, z: 0, r: 0.34 };
  /** People of other modules who walk about: whoever drives stops for them, whoever is on foot goes around them. Add a list of your own once and keep it up to date. */
  readonly guests: { x: number; y: number; z: number; vx: number; vz: number; r: number }[][] = [];
  /** Milliseconds spent in the last update. */
  ms = 0;

  constructor(private g: Game) {
    Net.load(g.world.base).then((net) => {
      this.net = net;
      for (const f of this.onNet) f(net);
      this.traffic = new Traffic(net, g.world, Math.random);
      this.traffic.onHonk = (c) => this.honk(c);
      this.fleet = new Fleet(net, (x, z, high) => g.world.floor(x, z, high).y);
      this.service = new Service(g, net, this.traffic, this.visitors, (x, y, z) => this.hidden(x, y, z), () => this.reach);
      this.walkers = new Walkers(net, g.world, Math.random); this.walkers.doings.mind = (p, dt, sits, busy) => g.passing.mind(p, dt, sits, busy); g.pastime.shop = (x, z) => this.walkers!.shop(x, z);
      g.stage.scene.add(this.fleet.root, this.walkers.people.root);
      for (const m of this.fleet.rare) g.sites.warm?.(m); // the first siren must not stop the picture
      g.sites.warm?.(this.walkers.people.things('phone', 'cup', 'book', 'brolly', 'redbrolly', 'flowers', 'pizza', 'cone', 'case')); // ready before the first one is in the picture
      g.onEmote.push((id) => { if (id === 'wave') this.walkers!.greet(g.player.x, g.player.z); });
      pave(g, net);
      gantries(g, net);
      this.names = new NameSigns(g);
      g.stage.scene.add(this.names.mesh);
    }).catch((e) => console.error('street life:', e));
  }
  get ready() { return !!this.net; }
  /** Phones get half of everything. */
  private get share() { return (this.g.input.touch ? 0.5 : 1) * [0, 1, 1.7][this.g.settings.life]; }
  get reach() { const P = this.g.player; return (this.g.input.touch ? 270 : REACH) + Math.min(150, Math.max(0, P.y - 40) * 0.8); }
  get wide() { return this.reach + (this.g.input.touch ? 60 : WIDE - REACH); }

  update(dt: number) {
    const { g, net, traffic: T, fleet, walkers: F } = this;
    if (!net || !T || !fleet || !F) return;
    const t0 = performance.now(), P = g.player, life = g.settings.life;
    this.names?.update();
    fleet.root.visible = F.people.root.visible = life > 0;
    if (!life) { if (this.level) { T.clear(); F.clear(); this.boxes.clear(); this.service!.leave(); this.solids(); } this.level = 0; if (this.visitors.length) { fleet.root.visible = true; fleet.draw(this.visitors, g.stage.camera, () => 1); } return; }
    if (!g.settled) { this.last = [1e9, 1e9]; return; }
    const jump = Math.hypot(P.x - this.last[0], P.z - this.last[1]) > 70, changed = life !== this.level || jump;
    this.last = [P.x, P.z];
    this.level = life;
    T.time = U.uTime.value;
    if (this.boxed !== CLOSED.box) this.close();
    g.stage.camera.updateMatrixWorld();
    this.jumped = changed;
    if (jump) { T.clear(); F.clear(); this.boxes.clear(); }
    if ((this.sinceLook += dt) > 1 || changed || Math.hypot(P.x - this.at[0], P.z - this.at[1]) > 30) this.look();
    if (changed) { this.trim(true); while (F.strolling > this.few) F.remove(F.all[F.all.length - 1]); this.fill(); }
    if (jump) this.service!.jump();
    const v = g.garage.riding ? g.garage.def! : null, you = this.you;
    you.x = P.x; you.y = P.y; you.z = P.z; you.vx = P.vx; you.vz = P.vz; you.r = v && v.kind !== 'pack' ? v.r + 0.3 : 0.34;
    F.guests = this.guests;
    if (dt > 0) {
      this.soften(this.bodies); // nobody bumps into himself
      this.gather();
      const n = Math.max(1, Math.ceil(dt / 0.05));
      this.service!.before();
      for (let i = 0; i < n; i++) { T.step(dt / n); F.update(dt / n, you, T); }
      for (const c of T.cars) if (c.siren) F.doings.notice(c.x, c.y + 1.8, c.z, 55); // heads turn after it
      this.renew(dt);
      this.service!.after(dt);
      this.sounds(dt);
    }
    this.solids();
    F.draw(g.stage.camera.position, you);
    const R = this.reach + EDGE, F1 = this.wide + EDGE, x = P.x, z = P.z;
    fleet.draw(this.visitors.length ? [...T.cars, ...this.visitors] : T.cars, g.stage.camera, (c) => c.track < 0 ? 1 : Math.max(0.01, Math.min(T.whole(c), ((c.far ? F1 : R) - Math.hypot(c.x - x, c.z - z)) / 34)));
    this.ms = performance.now() - t0;
  }

  private boxed: Shut | null = null;
  /** A street has been closed, or is open again. */
  private close() {
    const b = CLOSED.box, T = this.traffic!, F = this.walkers!, N = this.net!;
    this.boxed = b; T.shut.clear(); F.shut = b; this.sinceLook = 9;
    if (!b) return;
    const ways: number[] = [];
    N.near((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, Math.hypot(b[1] - b[0], b[3] - b[2]) / 2, ways);
    for (const l of ways) for (const w of [l * 2, l * 2 + 1]) { const t = N.first(w); if (t < 0) continue; const Q = N.path(t); for (let s = 0; s < Q.len; s += 3) if (shutIn(b, ...at(Q, s, spot))) { T.shut.add(w); break; } }
    for (const c of [...T.cars]) {
      const out = c.move >= 0 && T.shut.has(N.way[N.out[c.move]]);
      if (T.shut.has(N.way[c.track]) || shutIn(b, c.x, c.z) || (out && c.crossing)) { T.remove(c); this.boxes.delete(c); } else if (out) T.plan(c, c.track); // the next corner is another one now
    }
    for (const w of [...F.all]) if (F.barred(w.walk) || (w.next >= 0 && F.barred(w.next))) F.remove(w);
  }

  /** Take stock of the lanes around the player, the hour and the weather. */
  private near: number[] = [];
  private look() {
    const { g, net } = this, P = g.player, N = net!, R = this.reach, C = g.stage.conditions;
    this.sinceLook = 0;
    this.at = [P.x, P.z];
    this.hour = chicagoHour(C.time);
    const w = report(g);
    this.cold = cold(g);
    const F = this.wide + EDGE - 8;
    N.near(P.x, P.z, F, this.near);
    const L = this.lanes, big = this.near.length * 8 + 8;
    for (const l of L) { if (l.track.length < big) { l.track = new Int32Array(big * 2); l.sum = new Float64Array(big * 2); } l.n = 0; }
    this.size = [0, 0];
    this.streams.length = 0;
    let fast = 0;
    for (const l of this.near) for (const w of [l * 2, l * 2 + 1]) {
      const a = N.first(w);
      if (a < 0 || N.shut[w] || this.traffic!.shut.has(w)) continue;
      const kind = N.kind[l], Q = N.path(a), step = 24;
      if (kind === FAST) {
        for (let t = a; t < a + N.count(w); t++) {
          if (N.sort[t] !== THROUGH || N.dead[t]) continue;
          const q = N.path(t);
          let s0 = -1;
          for (let s = 0; ; s = Math.min(q.len, s + 12)) {
            at(q, s, spot);
            const near = Math.hypot(spot[0] - P.x, spot[1] - P.z) < F, end = s >= q.len;
            if (near && s0 < 0) s0 = s;
            if (s0 >= 0 && (!near || end)) {
              if (s - s0 > 24) { fast += s - s0; this.streams.push({ track: t, a: s0, b: s, from: s0 > 0 || this.traffic!.gate(w), to: !end, gap: this.kept.get(t) ?? [0, 0] }); }
              s0 = -1;
            }
            if (end) break;
          }
        }
        continue;
      }
      let inside = 0;
      for (let s = step / 2; s < Q.len + step / 2; s += step) { at(Q, Math.min(s, Q.len), spot); if (Math.hypot(spot[0] - P.x, spot[1] - P.z) < R) inside += Math.min(step, Q.len); }
      if (!inside) continue;
      for (let t = a; t < a + N.count(w); t++) {
        const bike = N.sort[t] === BIKE;
        if ((!bike && N.sort[t] !== THROUGH) || N.dead[t]) continue;
        const k = bike ? 1 : 0, q = bike ? (N.painted[t] ? inside : inside * 0.02) : inside * Traffic.load(kind) * (N.base[t] ? 0.6 : 1), o = L[k];
        this.size[k] += q;
        o.track[o.n] = t; o.sum[o.n++] = this.size[k];
      }
    }
    this.kept.clear();
    for (const q of this.streams) this.kept.set(q.track, q.gap);
    // Rush hours, quiet nights, weekends, a crowd before and after a game, and fewer bicycles in bad weather.
    const h = this.hour, day = chicagoDay(C.time), D = DAY[day === 0 || day === 6 ? 1 : 0].find((q) => h < q[0])!, k = this.share, foul = Math.max(C.rain, C.snow), wide = R / REACH;
    this.game = game(g) * Math.max(0, 1 - Math.max(0, Math.hypot(P.x - PARK[0], P.z - PARK[1]) - 350) / 500);
    const T = this.traffic!, slow = 1 - 0.18 * C.rain - 0.35 * Math.max(C.snow, C.snowCover);
    this.want[0] = Math.round(42 * wide * (1 - Math.exp(-this.size[0] / 1500)) * D[1] * k * (1 - 0.3 * C.snow) * (1 + 0.4 * this.game));
    this.want[1] = Math.round(Math.min(6, this.size[1] / 300) * k * (h < 6 || h > 21 ? 0.35 : 1) * (this.cold ? 0.4 : 1) * (1 - 0.8 * foul));
    const cars = Math.min((this.g.input.touch ? STREAM_PHONE : STREAM) * Math.min(1.3, k), (fast * D[2] * Math.min(1.25, k)) / 1000);
    this.space = cars > 1 ? fast / cars : 1e9;
    T.flow = D[3] * slow;
    T.errands = h > 7 && h < 20 ? 0.5 : 0.12;

    // People: shops bring them, night and bad weather keep them at home.
    const W = this.paths, near = 120;
    net!.walksNear(P.x, P.z, FAR, W.walk);
    let n = 0, local = 0;
    W.total = 0;
    for (const w of W.walk) {
      if (N.wk[w] !== WALK || N.off[w] || this.walkers!.barred(w)) continue;
      const A = N.wa[w], B = N.wb[w], len = Math.hypot(N.fx[A] - N.fx[B], N.fz[A] - N.fz[B]), dx = N.fx[B] - N.fx[A], dz = N.fz[B] - N.fz[A], t = Math.max(0, Math.min(1, ((P.x - N.fx[A]) * dx + (P.z - N.fz[A]) * dz) / (len * len || 1))), d = Math.hypot(N.fx[A] + dx * t - P.x, N.fz[A] + dz * t - P.z);
      if (d > FAR) continue;
      const q = (N.busy[w] / 255) * Math.min(len, 2 * Math.sqrt(Math.max(0, FAR * FAR - d * d)));
      if (d < near) local += (N.busy[w] / 255) * Math.min(len, 2 * Math.sqrt(near * near - d * d));
      W.total += q; W.walk[n] = w; W.sum[n++] = W.total;
    }
    W.walk.length = W.sum.length = n;
    const awake = h < 5 ? 0.12 : h < 7 ? 0.5 : h < 21 ? 1 : h < 23 ? 0.6 : 0.35, frost = w && w.temp < 25 ? 0.75 : 1, home = h > 15.8 && h < 18.8 ? 1.35 : 1; // on the way home, whatever the season
    const full = 1 + 0.3 * Math.max(0, Math.min(1, (local - 1000) / 200)); // the fullest corners of the city are fuller still
    this.crowd = full * (1.6 * Math.min(1, local / 90) + 11 * (1 - Math.exp(-Math.max(0, local - 55) / 800))) * (1 + (FAR - near) / near * 0.8) * awake * home * frost * (1 - 0.55 * C.rain) * (1 - 0.5 * C.snow) * (1 + 1.6 * this.game) * this.share;
    const F2 = this.walkers!, calls: { b: BusStop; hx: number; hz: number }[] = [];
    F2.cold = this.cold; F2.around = W.walk;
    const D2 = F2.doings; D2.wide = !(g.input.touch || g.world.lite); D2.rain = C.rain; D2.slick = Math.max(C.snow, C.snowCover); D2.cold = this.cold; D2.hour = h; D2.warm = (w?.temp ?? 60) > 82;
    F2.mild = !this.cold && C.rain < 0.1 && h > 7 && h < 22; F2.open = h > 8 && h < 22; F2.runs = C.rain > 0.1 || C.snow > 0.5 || h < 6 || h > 21.5 ? 0 : this.cold ? 0.03 : 0.045;
    F2.riders = (h < 5 ? 0.15 : h < 6.5 ? 0.6 : h < 9.5 ? 1.5 : h < 15 ? 0.9 : h < 19 ? 1.5 : h < 22 ? 0.8 : 0.4) * this.share;
    F2.survey(P.x, P.z);
    for (const l of this.near) for (const w of [l * 2, l * 2 + 1]) for (const b of N.stops.get(w) ?? []) {
      if (Math.hypot(b.x - P.x, b.z - P.z) > FAR - 18) continue;
      const Q = N.path(N.first(w)), s = Math.min(Q.len - 1, Math.max(1, b.r - Q.r[0]));
      at(Q, s - 1, spot); const ax = spot[0], az = spot[1];
      at(Q, s + 1, spot); const d = Math.hypot(spot[0] - ax, spot[1] - az) || 1;
      calls.push({ b, hx: (spot[0] - ax) / d, hz: (spot[1] - az) / d });
    }
    F2.wait(P.x, P.z, U.uTime.value, calls, (x, z) => this.jumped || this.hidden(x, g.world.surface(x, z).y, z));
    this.walkers!.posts = [...g.locals.list.filter((l) => Math.abs(l.x - P.x) < FAR && Math.abs(l.z - P.z) < FAR && g.locals.figure(l)), ...IN_THE_WAY];
  }

  /** Streets, bicycles, or 2 for fast roads. */
  private group(c: Car) { return c.kind === CYCLE ? 1 : this.net!.kind[this.net!.way[c.track] >> 1] === FAST ? 2 : 0; }
  private have() { const n = [0, 0, 0]; for (const c of this.traffic!.cars) { const k = this.group(c); n[k]++; if (k === 2) c.far = true; } return n; }

  /** Everyone at once, for a new place or a new setting. */
  private fill() {
    const n = this.have();
    for (let k = 0; k < 2; k++) for (let tries = this.want[k] * 14; tries > 0 && n[k] < this.want[k]; tries--) if (this.spawn(k, true)) n[k]++;
    const T = this.traffic!, P = this.g.player;
    for (const q of this.streams) for (let s = q.a + Math.random() * this.space; s < q.b; s += Math.max(12 + 21 * T.flow, this.space * (0.45 + 1.1 * Math.random()))) {
      at(this.net!.path(q.track), s, spot);
      if (Math.hypot(spot[0] - P.x, spot[1] - P.z) > 12) this.dress(this.someone(q.track, s));
    }
    for (let tries = 90; tries > 0 && this.walkers!.strolling < this.few; tries--) this.stroll(true);
  }

  /** Keep the numbers up, out of sight. Remove whoever is too far away. */
  private renew(dt: number) {
    const T = this.traffic!, F = this.walkers!, P = this.g.player, R = this.reach, n = this.have();
    if ((this.moodT -= dt) < 0) { this.moodT = 25 + 30 * Math.random(); this.mood = 0.65 + 0.7 * Math.random(); this.luck = Math.random(); } // never quite the same number
    const some = this.few;
    for (let i = F.all.length - 1; i >= 0; i--) { const w = F.all[i], d = Math.hypot(w.p.x - P.x, w.p.z - P.z); if (d > FAR || (!w.way && F.strolling > some + 1 && Math.random() < 0.02 && d > 30 && !F.crossing(w) && this.hidden(w.p.x, w.p.y, w.p.z))) F.remove(w); }
    if (F.strolling < some) { if (Math.random() < 0.5) { if (Math.random() < 0.5) F.leaveHouse(P.x, P.z, this.paths.walk, F.open && Math.random() < 0.75); } else if (Math.random() < 0.6) this.stroll(false); }
    const F1 = this.wide;
    for (let i = T.cars.length - 1; i >= 0; i--) {
      const c = T.cars[i], d = Math.hypot(c.x - P.x, c.z - P.z);
      if (d > (c.far ? F1 : R) + EDGE || (c.stuck > 25 && d > 12 && this.hidden(c.x, c.y, c.z))) { T.remove(c); this.boxes.delete(c); }
    }
    this.pour();
    for (let k = 0; k < 2; k++) {
      if (n[k] < this.want[k]) { for (let t = Math.min(4, this.want[k] - n[k]); t > 0; t--) this.spawn(k, false); } else if (n[k] > this.want[k] + 3) this.trim(false);
    }
  }

  /** Keep the fast roads flowing: a new car at the far ends of the lanes whenever there is space for one. */
  private pour() {
    const T = this.traffic!, N = this.net!, S = this.streams, some = Math.ceil(S.length / 3);
    if (this.space > 1e6 || T.cars.length > 330) return;
    for (let i = 0; i < some; i++) {
      const q = S[this.turn++ % S.length], P = N.path(q.track), way = N.way[q.track];
      for (const e of [0, 1] as const) {
        if (!(e ? q.to : q.from)) continue;
        const s = e ? q.b - 3 : q.a + 3.2, r = P.r[0] + s, d = N.offset(q.track, r), need = (q.gap[e] ||= this.space * (0.4 + 1.2 * Math.random()) * (e ? 1.7 : 1));
        let free = 1e9;
        for (const c of T.cars) if (!c.crossing && N.way[c.track] === way && Math.abs(c.d - d) < 1.7) { const g = e ? r - c.r : c.r - r; if (g > -8 && g < free) free = g; }
        if (free > need && this.dress(this.someone(q.track, s))) q.gap[e] = 0;
      }
    }
  }

  private trim(now: boolean) {
    const T = this.traffic!, n = this.have();
    for (let i = T.cars.length - 1; i >= 0; i--) {
      const c = T.cars[i], k = this.group(c);
      if (c.job || n[k] <= this.want[k] || (!now && (Math.random() < 0.97 || !this.hidden(c.x, c.y, c.z)))) continue;
      T.remove(c); this.boxes.delete(c); n[k]--;
      if (!now) return;
    }
  }

  /** A car of some kind on a lane. */
  private someone(track: number, s: number) {
    const r = Math.random(), taxi = this.net!.kind[this.net!.way[track] >> 1] === FAST ? 0.97 : 0.945;
    let q = r / 0.9, i = 0; while (i < MIX.length - 1 && q >= MIX[i][0]) q -= MIX[i++][0];
    const [kind, body] = r < 0.9 ? [MIX[i][1], MIX[i][2]] : r < taxi ? [VAN, 5] : [TAXI, 0];
    return this.traffic!.put(track, s, kind, body);
  }

  /** One new car, bus or bicycle. Unless `open`, only where the player cannot see it come. */
  private spawn(k: number, open: boolean) {
    const { g, net, traffic: T } = this, N = net!, l = this.lanes[k], P = g.player, R = this.reach;
    if (!l.n) return false;
    const pick = Math.random() * this.size[k];
    let a = 0, b = l.n - 1;
    while (a < b) { const m = (a + b) >> 1; if (l.sum[m] < pick) a = m + 1; else b = m; }
    const t = l.track[a], Q = N.path(t), s = Math.random() * Q.len;
    at(Q, s, spot);
    const [x, z] = spot, d = Math.hypot(x - P.x, z - P.z);
    if (d > R || d < (open ? 9 : 40)) return false;
    if (!open && !this.hidden(x, g.world.surface(x, z).y, z)) return false;
    if (k === 1) return this.dress(T!.put(t, s, CYCLE));
    const bus = N.route[t] && Math.random() < 0.09 && T!.cars.filter((c) => c.kind === BUS).length < 3 && !T!.cars.some((c) => c.kind === BUS && Math.hypot(c.x - x, c.z - z) < 160);
    return this.dress(bus ? T!.put(t, s, BUS) : this.someone(t, s), N.route[t]);
  }

  /** Paint, and a rider or a route number. */
  private dress(c: Car | null, route = 0) {
    if (!c) return false;
    const body = c.kind;
    if (body === BUS) { c.tint = 0xffffff; c.route = route; } else if (body === TAXI) c.tint = 0xf0b21a; else if (c.body === 5 && Math.random() < 0.7) c.tint = 0xe9e8e4; else { const l = OLD(c.body) ? FADED : PAINT; c.tint = l[Math.floor(Math.random() * l.length)]; }
    if (body === CYCLE) { c.tint = [0x2f5f86, 0x7d1f22, 0x23262b, 0xe9e8e4, 0x3a7a55][Math.floor(Math.random() * 5)]; c.bodyTint = Math.floor(Math.random() * RIDER.shirts); c.skin = RIDER.shirts + Math.floor(Math.random() * RIDER.skins); }
    return true;
  }

  /** One more person on the sidewalk, out of sight unless `open`. */
  private stroll(open: boolean) {
    const N = this.net!, W = this.paths, P = this.g.player;
    if (!W.walk.length) return;
    const pick = Math.random() * W.total;
    let i = 0;
    while (i < W.sum.length - 1 && W.sum[i] < pick) i++;
    const L = N.line(W.walk[i]), s = Math.random() * L.len;
    at(L, s, spot);
    const d = Math.hypot(spot[0] - P.x, spot[1] - P.z);
    if (d > FAR - 1 || d < (open ? 5 : 28) || (!open && d < FAR - 10 && !this.hidden(spot[0], this.g.world.surface(spot[0], spot[1]).y, spot[1]))) return;
    this.walkers!.add(W.walk[i], s, Math.random() < 0.5);
  }

  /** Out of the player's sight: far away, behind them, or behind a building. */
  hidden(x: number, y: number, z: number) {
    const cam = this.g.stage.camera, p = cam.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d > this.reach - 4) return true;
    const e = cam.matrixWorld.elements, fx = -e[8], fz = -e[10], l = Math.hypot(fx, fz);
    if (l > 0.35 && (dx * fx + dz * fz) / l / d < Math.cos(Math.min(1.45, Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) + 0.3)) && d > 48) return true;
    // A wall in between, seen from both ends of the car.
    const C = this.g.world.collision, nx = -dz / d, nz = dx / d;
    for (const o of [-2.6, 2.6]) {
      let hits = 0;
      for (let s = 6; s < d - 4; s += 3.5) { const f = s / d, h = p.y + (y + 1.4 - p.y) * f; if (C.blocked(p.x + (dx + nx * o) * f, p.z + (dz + nz * o) * f, h, h + 0.1) && ++hits > 1) break; }
      if (hits < 2) return false;
    }
    return true;
  }

  /** What cars have to stop for. */
  private gather() {
    const { g } = this, O = this.traffic!.obstacles, P = g.player, G = g.garage, v = G.current;
    O.length = 0;
    let n = 0;
    const put = (x: number, y: number, z: number, r: number, vx: number, vz: number, you: boolean, left = false, gap = 0) => { const o = (this.pool[n] ??= { x: 0, y: 0, z: 0, r: 0, vx: 0, vz: 0, you: false, left: false, gap: 0 }); n++; o.x = x; o.y = y; o.z = z; o.r = r; o.vx = vx; o.vz = vz; o.you = you; o.left = left; o.gap = gap; O.push(o); };
    if (v && v.def.kind !== 'pack' && v.def.kind !== 'water') {
      const left = !G.riding && Math.abs(v.vx) + Math.abs(v.vz) < 0.3;
      for (const f of v.def.off) { const [x, z] = v.forward(f); put(x, v.y, z, v.def.r, v.vx, v.vz, true, left, left ? 0 : 3.4); } // room to swing out, should the player get off here
    }
    if (G.walking || v?.def.kind === 'pack') put(P.x, P.y, P.z, 0.36, P.vx, P.vz, true);
    for (const l of [BARS, HALTS]) for (const [x, y, z, r] of l) put(x, y, z, r, 0, 0, false);
    for (const l of this.guests) for (const q of l) put(q.x, q.y, q.z, q.r, q.vx, q.vz, false);
    for (const o of IN_THE_WAY) if (o.v && o.v > 0.2 && Math.abs(o.x - P.x) < 120 && Math.abs(o.z - P.z) < 120) put(o.x, o.y ?? P.y, o.z, 0.5, Math.cos(o.a ?? 0) * o.v, -Math.sin(o.a ?? 0) * o.v, false);
    for (const w of this.walkers!.all) if (this.walkers!.crossing(w)) put(w.p.x, w.p.y, w.p.z, 0.3, w.vx, w.vz, false);
  }

  /** Take my own solid boxes out of the shared list; others may keep moving things there too. */
  private soften(mine: Set<Prism>) {
    const M = this.g.world.collision.moving;
    let n = 0;
    for (const q of M) if (!mine.has(q)) M[n++] = q;
    M.length = n;
    mine.clear();
  }

  /** Cars and people near the player are solid. */
  private solids() {
    const M = this.g.world.collision.moving, P = this.g.player;
    this.soften(this.solid);
    for (const c of this.visitors.length ? [...this.traffic!.cars, ...this.visitors] : this.traffic!.cars) {
      if (Math.abs(c.x - P.x) > 26 || Math.abs(c.z - P.z) > 26) continue;
      let b = this.boxes.get(c);
      if (!b) { if (this.boxes.size > 80) this.boxes.clear(); this.boxes.set(c, (b = box())); }
      place(b, c.x, c.z, c.hx, c.hz, c.len / 2, c.hw, c.y - 0.3, c.y + (c.kind === BUS ? 3.1 : c.kind === CYCLE ? 1.7 : c.job ? JOBS[c.job]!.size[2] : CARS[c.body][2]));
      M.push(b); this.solid.add(b);
    }
    this.soften(this.bodies);
    for (const w of this.walkers!.all) {
      const q = w.p;
      if (Math.abs(q.x - P.x) > 12 || Math.abs(q.z - P.z) > 12) continue;
      const b = (w.box ??= box());
      place(b, q.x, q.z, 1, 0, 0.15, 0.15, q.y - 0.1, q.y + 1.75);
      M.push(b); this.bodies.add(b);
    }
  }

  private honk(c: Car) {
    if (this.quiet > 0) return;
    this.quiet = 2.4; this.walkers?.doings.notice(c.x, c.y + 1.2, c.z, 38);
    audio.play(c.kind === BUS ? 'bus-horn' : c.kind === CYCLE ? 'bell' : 'horn', audio.near(c.x, c.z, 90));
  }

  /** Tyres on the road as cars go by, and a low hum from all of them. */
  private sounds(dt: number) {
    this.quiet -= dt;
    this.rumble -= dt;
    const { g } = this, P = g.player, T = this.traffic!, muffled = (g.inside ? 0.25 : 1) * (1 - g.ambience.hush), wet = U.uWet.value;
    if (muffled < 0.002) return; // a moment that needs quiet has it from the cars too
    let sum = 0;
    for (const c of T.cars) {
      const near = audio.near(c.x, c.z, 110) * Math.min(1, c.v / 12) * (c.kind === CYCLE ? 0 : c.kind === BUS ? 2 : 1);
      if (near <= 0 || Math.abs(c.y - P.y) > 25) continue;
      sum += near;
      const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz);
      if (d > 17 || c.v < 5 || c.kind === CYCLE || (this.passed.get(c) ?? -9) > T.time - 5) continue;
      if ((dx * c.hx + dz * c.hz) / c.v > 0.55) continue; // still coming
      this.passed.set(c, T.time);
      const k = (1 - d / 19) ** 1.4 * Math.min(1.2, c.v / 13) * muffled;
      audio.hiss(620 + 30 * c.v + 900 * wet, 0.5, 0.10 * k * (1 + wet), 0.75, 0, 0.3, 'bandpass', 330 + 500 * wet);
      if (c.kind === BUS || c.kind === VAN) audio.tone(74, 0.05 * k, 0.7, 'sawtooth', 0, 0.3, 58);
    }
    if (this.rumble < 0) { this.rumble = 0.9; const l = Math.min(0.05, sum * 0.012) * muffled; if (l > 0.002) audio.hiss(210, 0.4, l, 1.3, 0, 0.8, 'lowpass', 190); }
  }
}

/** How much a home game is felt in the streets around the park: people come from two hours before it and leave three hours after the first pitch. */
function game(g: Game) {
  const t = g.live.data.cubs?.home;
  if (!t) return 0;
  const h = (g.stage.conditions.time.getTime() - t) / 3600000, k = (a: number, b: number, c: number, d: number) => Math.max(0, Math.min(1, (h - a) / (b - a), (d - h) / (d - c)));
  return Math.max(k(-2.5, -1.2, 0.2, 0.8), k(2.5, 2.9, 3.6, 4.6));
}

const spot: [number, number] = [0, 0];
const box = (): Prism => ({ minX: 0, minZ: 0, maxX: 0, maxZ: 0, z0: 0, z1: 0, rings: [new Float32Array(8)], style: -1 });
/** Put a box somewhere: middle, heading, half length and half width, bottom and top. */
function place(b: Prism, x: number, z: number, hx: number, hz: number, l: number, w: number, y0: number, y1: number) {
  const r = b.rings[0], ex = Math.abs(l * hx) + Math.abs(w * hz), ez = Math.abs(l * hz) + Math.abs(w * hx);
  r[0] = x + l * hx - w * hz; r[1] = z + l * hz + w * hx; r[2] = x + l * hx + w * hz; r[3] = z + l * hz - w * hx;
  r[4] = x - l * hx + w * hz; r[5] = z - l * hz - w * hx; r[6] = x - l * hx - w * hz; r[7] = z - l * hz + w * hx;
  b.minX = x - ex; b.maxX = x + ex; b.minZ = z - ez; b.maxZ = z + ez; b.z0 = y0; b.z1 = y1;
}
