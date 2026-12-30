import { audio } from '../../core/audio';
import { chicagoDay, chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { C } from '../../world/classes';
import { BIKE, MAIN, MINOR, SIDE, THROUGH, at, type Net } from './net';
import { Plowed } from './plowed';
import { AMBULANCE, ENGINE, GARBAGE, JOBS, MAIL, PLOW, POLICE, SCHOOL, SWEEPER, TOW } from './rigs';
import { Car, CYCLE, SEDAN, VAN, type Traffic } from './traffic';

const DATE = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', timeZone: 'America/Chicago' });
/** Month times a hundred and the day. */
const dated = (t: Date) => { const p = DATE.formatToParts(t), n = (k: string) => Number(p.find((q) => q.type === k)!.value); return n('month') * 100 + n('day'); };
/** How many seconds pass on average until the next one, and how many there may be at a time. */
const EVERY: Record<number, [number, number]> = { [PLOW]: [30, 2], [POLICE]: [110, 1], [SCHOOL]: [70, 1], [MAIL]: [100, 1], [TOW]: [260, 1], [SWEEPER]: [140, 1] };
/** Fastest speeds, m/s. */
const PACE: Record<number, number> = { [PLOW]: 8, [SCHOOL]: 9.5, [MAIL]: 9, [TOW]: 10.5, [SWEEPER]: 3.4 };
/** Seconds between two calls for the fire engine and its like. */
const CALL = [210, 480];
/** The truck of the alleys keeps this far from the wall on its right, and leaves this much on one side for whoever wants to get by. */
const WALL = 0.16, GAP = 0.9;

/** The way of the truck through an alley, a point every metre. */
interface Lane { x: number[]; z: number[] }

/** Who works in the streets: snow plows, police, fire engines and ambulances on a call, the garbage truck of the alleys, school buses, the mail, tow trucks and street sweepers. Few, and each in its season and at its hours. */
export class Service {
  /** The garbage truck, which no lane of the map knows, and its way. */
  readonly truck = new Car(); lane: Lane | null = null; private s = 0; private stop = 0; private wait = 0; private done = false;
  private tick = 0; private call = 40 + 110 * Math.random(); private wail = 0; private hum = 0; private spray = 0; private near: number[] = [];
  private pulled = new Set<Car>(); private cleared: Plowed | null = null;
  constructor(private g: Game, private N: Net, private T: Traffic, private visitors: Car[], private hidden: (x: number, y: number, z: number) => boolean, private reach: () => number) {
    const c = this.truck, J = JOBS[GARBAGE]!; c.kind = VAN; c.job = GARBAGE; c.body = 5; c.track = -1; c.tint = 0xffffff; c.len = J.size[0]; c.hw = J.size[1]; [c.rear, c.front] = J.axles; c.big = true; c.id = 4711;
  }
  /** Somebody on a call who is near, for whoever wants to turn the head. */
  get siren(): Car | null { return this.T.cars.find((c) => c.siren) ?? null; }

  /** Is it the season, the day and the hour for one? */
  due(job: number) {
    const Q = this.g.stage.conditions, h = chicagoHour(Q.time), d = chicagoDay(Q.time), work = d > 0 && d < 6, snowy = Q.snow > 0.1 || Q.snowCover > 0.25, n = dated(Q.time);
    if (job === PLOW) return snowy;
    if (job === SCHOOL) return work && ((h > 6.8 && h < 9.2) || (h > 14.2 && h < 16.6)) && ((n > 105 && n < 612) || (n > 819 && n < 1220));
    if (job === MAIL) return d > 0 && h > 8.5 && h < 17.5 && n !== 1225 && n !== 101 && n !== 704;
    if (job === SWEEPER) return work && h > 8.8 && h < 14.2 && n > 400 && n < 1116 && Q.rain < 0.2 && !snowy;
    if (job === GARBAGE) return work && h > 6 && h < 14 && n !== 1225 && n !== 101;
    return true;
  }
  /** Before the cars move: who makes room for a siren. */
  before() {
    const { T, N } = this; let any = false;
    for (const c of T.cars) c.wary = c.pushed = false;
    for (const s of T.cars) {
      if (!s.siren) continue; any = true;
      const way = N.way[s.track];
      for (const c of T.cars) {
        if (c === s || c.kind === CYCLE || c.siren) continue;
        const w = N.way[c.track], dx = c.x - s.x, dz = c.z - s.z, f = dx * s.hx + dz * s.hz;
        if (f < -4 || f > 80 || Math.abs(dz * s.hx - dx * s.hz) > 14) continue;
        if (w === (way ^ 1)) c.wary = f > 4;
        else if (w === way && !c.errand && f > 0 && f < 58) { if (!s.crossing && s.v > 3 && f > 12 && this.pulled.size < 4 && T.yields(c)) this.pulled.add(c); else c.pushed = f < 50; }
      }
    }
    if (!any && !this.pulled.size) return;
    for (const c of this.pulled) {
      const E = c.errand; if (!E || !c.live || E.state === 2) { this.pulled.delete(c); continue; }
      if (E.state === 1 && c.halt > 1.6 && !T.cars.some((s) => s.siren && (s.x - c.x) * c.hx + (s.z - c.z) * c.hz < c.len / 2 + s.len / 2 + 3 && Math.hypot(s.x - c.x, s.z - c.z) < 90)) c.halt = 0.8 + 0.8 * Math.random(); // it is past
    }
  }

  after(dt: number) {
    const { g, T } = this;
    if ((this.tick -= dt) < 0) {
      this.tick = 1; g.settled && this.look();
      if ((this.call -= 1) < 0 && this.send(Math.random() < 0.45 ? ENGINE : Math.random() < 0.6 ? AMBULANCE : POLICE, true)) this.call = CALL[0] + (CALL[1] - CALL[0]) * Math.random();
    }
    this.alley(dt); this.sounds(dt);
    if (!this.cleared && U.uSnow.value > 0.1 && T.cars.some((c) => c.job === PLOW)) g.stage.scene.add((this.cleared = new Plowed()).mesh); this.cleared?.update(T.cars);
    { const c = this.siren; if (c) (g as Game & { street?: { walkers?: { doings: { notice?: (x: number, y: number, z: number, far: number) => void } } | null } }).street?.walkers?.doings.notice?.(c.x, c.y + 1.5, c.z, 45); } // people look over
    this.spray -= dt; const step = this.spray < 0; if (step) this.spray = 0.04;
    if (step) for (const c of T.cars) if (c.job === PLOW && c.v > 1.5 && Math.hypot(c.x - g.player.x, c.z - g.player.z) < 85) this.plows(c);
  }
  private look() {
    const { T } = this;
    for (const k of Object.keys(EVERY)) { const job = Number(k), [every, most] = EVERY[job]; if (Math.random() < 1 / every && this.due(job) && T.cars.filter((c) => c.job === job).length < most) this.send(job); }
    if (!this.lane && Math.random() < 0.25 && this.due(GARBAGE)) this.find();
  }

  /** One of them, out of sight and on its way towards the player. */
  send(job: number, siren = false): Car | null {
    const { g, N, T } = this, P = g.player, R = this.reach(), long = JOBS[job]!.size[0] > 6.5;
    N.near(P.x, P.z, R, this.near);
    for (let tries = 0; tries < 60; tries++) {
      const l = this.near[Math.floor(Math.random() * this.near.length)], k = N.kind[l]; if (l === undefined || (k !== MAIN && k !== MINOR && (long || siren || k !== SIDE))) continue;
      const w = l * 2 + (Math.random() < 0.5 ? 1 : 0), a = N.first(w); if (a < 0 || N.shut[w] || T.shut.has(w)) continue;
      const t = a + Math.floor(Math.random() * N.count(w)); if (N.sort[t] === BIKE || N.sort[t] !== THROUGH || N.dead[t] || (long && !N.route[t])) continue; // the long ones keep to streets where buses run
      const Q = N.path(t), s = Math.random() * Q.len; at(Q, s, p0); at(Q, Math.min(Q.len, s + 3), p1);
      const dx = P.x - p0[0], dz = P.z - p0[1], d = Math.hypot(dx, dz), e = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (d < 60 || d > R || e < 0.5) continue;
      const hx = (p1[0] - p0[0]) / e, hz = (p1[1] - p0[1]) / e; if (dx * hx + dz * hz < 30 || (tries < 40 && Math.abs(dz * hx - dx * hz) > 70) || !this.hidden(p0[0], g.world.surface(p0[0], p0[1]).y, p0[1])) continue;
      const c = T.put(t, s, job === POLICE ? SEDAN : VAN, job === POLICE ? 9 : 5, job); if (!c) continue;
      c.tint = 0xffffff; c.siren = siren; c.flash = siren || job === PLOW || job === SWEEPER; c.most = PACE[job] ?? 99; if (siren) c.errand = null;
      return c;
    }
    return null;
  }

  // --------------------------------------------------------------- alley --
  /** An alley near the player that is long, straight and wide enough, with its end out of sight. */
  private find() {
    const { g } = this, W = g.world, P = g.player, a = Math.random() * 6.2832, d = 25 + 110 * Math.random(), x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d;
    if (!W.isReady(x, z, 60) || W.surface(x, z).cls !== C.ALLEY) return;
    let best = 0, dir = 0;
    for (let k = 0; k < 16; k++) { const e = (k / 16) * Math.PI, cx = Math.cos(e), cz = Math.sin(e); let n = 0; for (const s of [1, -1]) for (let i = 1; i < 30 && W.surface(x + cx * s * i, z + cz * s * i).cls === C.ALLEY; i++) n++; if (n > best) { best = n; dir = e; } }
    if (best < 26) return;
    if (Math.random() < 0.5) dir += Math.PI;
    const L = this.trace(x, z, Math.cos(dir), Math.sin(dir)); if (!L) return;
    const c = this.truck, s = c.len / 2 + 1.4;
    if (!this.hidden(L.x[5], W.surface(L.x[5], L.z[5]).y, L.z[5]) || Math.hypot(L.x[5] - P.x, L.z[5] - P.z) < 22) return;
    this.lane = L; this.s = s; this.stop = s + 6 + 8 * Math.random(); this.wait = 0; this.done = false; c.v = 0; c.spin = 0; c.packs = 0; c.live = true; c.flash = true; this.pose(0); this.visitors.push(c);
  }
  /** What is free across the alley at a point, to the left and to the right of a heading. */
  private room(x: number, z: number, hx: number, hz: number): [number, number, number] | null {
    const W = this.g.world, y = W.surface(x, z).y, lim = (s: number) => { let o = 0, own = 0; for (; o < 3.6; o += 0.15) { const px = x - hz * o * s, pz = z + hx * o * s, q = W.surface(px, pz); if ((q.cls !== C.ALLEY && q.cls !== C.PAVED) || Math.abs(q.y - y) > 0.35 || W.collision.blocked(px, pz, y + 0.35, y + 3.45)) break; if (q.cls === C.ALLEY) own = o; } return [o, own]; };
    if (W.surface(x, z).cls !== C.ALLEY) return null; const [r, a] = lim(1), [l, b] = lim(-1); return [-l, r, (a - b) / 2];
  }
  private trace(x: number, z: number, hx: number, hz: number): Lane | null {
    const walk = (s: number) => {
      let px = x, pz = z, ux = hx * s, uz = hz * s; const out: [number, number][] = [];
      for (let i = 0; i < 130; i++) {
        const q = this.room(px, pz, ux, uz); if (!q) break;
        let [a, b, m] = q; if (s < 0) [a, b, m] = [-b, -a, -m];
        const w = this.truck.hw, right = b - w - WALL, o = Math.max(m - w - a, b - m - w) >= GAP + 0.05 ? m : right; // in the middle if there is room to pass, else along the wall on the right
        if (right - w - a < GAP - 0.1 || o - w < a) break;
        const nx = -uz * s, nz = ux * s, k = i ? 0.3 : 1, tx = px + nx * o * k, tz = pz + nz * o * k; out.push([tx, tz]);
        if (out.length > 6) { const [ax, az] = out[out.length - 7], l = Math.hypot(tx - ax, tz - az) || 1, ex = (tx - ax) / l, ez = (tz - az) / l; if (ex * ux + ez * uz < 0.93) break; ux += (ex - ux) * 0.25; uz += (ez - uz) * 0.25; const n = Math.hypot(ux, uz); ux /= n; uz /= n; }
        px = tx + ux; pz = tz + uz;
      }
      return out;
    };
    const f = walk(1), b = walk(-1).slice(1).reverse(), all = [...b, ...f], n = all.length; if (n < 34) return null;
    // Smooth, then drive it once in thought: does the body fit everywhere, and can somebody get by?
    const X = all.map((_, i) => { let q = 0, m = 0; for (let k = Math.max(0, i - 3); k <= Math.min(n - 1, i + 3); k++) { q += all[k][0]; m++; } return q / m; }), Z = all.map((_, i) => { let q = 0, m = 0; for (let k = Math.max(0, i - 3); k <= Math.min(n - 1, i + 3); k++) { q += all[k][1]; m++; } return q / m; });
    const W = this.g.world, c = this.truck, l = c.len / 2, on = (v: number): [number, number] => { const i = Math.max(0, Math.min(n - 2, Math.floor(v))), f = v - i; return [X[i] + (X[i + 1] - X[i]) * f, Z[i] + (Z[i + 1] - Z[i]) * f]; }, m0 = Math.ceil(l) + 1; let from = 0, to = 0, start = m0;
    for (let v = m0; v < n - m0; v += 0.5) {
      const [bx, bz] = on(v + c.rear), [fx, fz] = on(v + c.front), q = Math.hypot(fx - bx, fz - bz) || 1, ux = (fx - bx) / q, uz = (fz - bz) / q, mx = bx - ux * c.rear, mz = bz - uz * c.rear, K = W.collision;
      // The body with a hand's breadth around it, against everything, poles and the corners of walls too; and beside it somebody has to get by, on one side or the other.
      const free = (f: number, o: number, l: number, w: number) => { const px = mx + ux * f - uz * o, pz = mz + uz * f + ux * o, y = W.surface(px, pz).y; return !K.within(px, pz, ux, uz, l, w, y + 0.35, y + 3.45); };
      const ok = free(0, 0, l + 0.1, c.hw + 0.12) && [-l, -l * 0.66, -l * 0.33, 0, l * 0.33, l * 0.66, l].every((f) => [1, -1].some((e) => free(f, e * (c.hw + 0.5), 0.05, 0.35)));
      if (!ok) { start = Math.floor(v) + 1; continue; } if (v === Math.floor(v) && v - start > to - from) { from = start; to = v; }
    }
    if (to - from < 20) return null; const i0 = from - m0 + 1, i1 = to + m0; return { x: X.slice(i0, i1), z: Z.slice(i0, i1) }; // half a truck more at both ends
  }
  private on(s: number): [number, number] { const L = this.lane!, i = Math.max(0, Math.min(L.x.length - 2, Math.floor(s))), f = s - i; return [L.x[i] + (L.x[i + 1] - L.x[i]) * f, L.z[i] + (L.z[i + 1] - L.z[i]) * f]; }
  private pose(dt: number) {
    const c = this.truck, W = this.g.world, [bx, bz] = this.on(this.s + c.rear), [fx, fz] = this.on(this.s + c.front), l = Math.hypot(fx - bx, fz - bz) || 1, ox = c.hx, oz = c.hz; c.hx = (fx - bx) / l; c.hz = (fz - bz) / l;
    c.x = bx - c.hx * c.rear; c.z = bz - c.hz * c.rear; c.yaw = Math.atan2(-c.hx, -c.hz); const b = W.surface(bx, bz).y, f = W.surface(fx, fz).y, base = c.front - c.rear, k = dt > 0 ? 1 - Math.exp(-6 * dt) : 1, y = b + ((f - b) * -c.rear) / base;
    c.y += (y - c.y) * k; c.pitch += (Math.atan2(f - b, base) - c.pitch) * k; c.steer += ((dt > 0 && c.v > 0.1 ? Math.max(-0.4, Math.min(0.4, ((oz * c.hx - ox * c.hz) / dt / c.v) * base)) : 0) - c.steer) * Math.min(1, dt * 4);
  }
  /** The truck drives a few metres, stands, packs, and drives on. At the end it waits until nobody looks. */
  private alley(dt: number) {
    const c = this.truck, L = this.lane; if (!L) return;
    const P = this.g.player, end = L.x.length - 1 - c.len / 2 - 0.4, far = Math.hypot(c.x - P.x, c.z - P.z);
    if (far > this.reach() || (this.done && far > 25 && this.hidden(c.x, c.y, c.z))) { this.leave(); return; }
    let go = 2.6;
    if (this.wait > 0) { this.wait -= dt; go = 0; const t = 7.5 - this.wait; c.packs = t < 1.5 ? 0 : t < 3.2 ? (t - 1.5) / 1.7 : t < 4.4 ? 1 : Math.max(0, 1 - (t - 4.4) / 1.8); } else c.packs = 0;
    if (this.s > this.stop - 0.1 && !this.done) { if (this.stop >= end) this.done = true; else { this.wait = 7.5; this.stop += 11 + 9 * Math.random(); if (this.stop > end - 4) this.stop = end; } }
    const rest = this.stop - this.s; go = this.done ? 0 : Math.min(go, Math.sqrt(Math.max(0, 2 * 1.1 * rest)));
    for (const o of this.T.obstacles) { const dx = o.x - c.x, dz = o.z - c.z, f = dx * c.hx + dz * c.hz - c.len / 2 - o.r, side = Math.abs(dz * c.hx - dx * c.hz); if (f > -1.5 && f < 7 && side < c.hw + o.r + 0.3 && Math.abs(o.y - c.y) < 3) go = Math.min(go, Math.sqrt(Math.max(0, 2 * 2.4 * (f - 1.8)))); }
    c.v = go < c.v ? Math.max(go, c.v - 5 * dt) : Math.min(go, c.v + 0.9 * dt); c.brake = go < c.v - 0.05 || c.v < 0.05 ? 1 : 0;
    if (c.v > 0) { this.s = Math.min(end, this.s + c.v * dt); c.spin += c.v * dt; } this.pose(dt);
  }
  leave() { this.lane = null; this.truck.live = false; const i = this.visitors.indexOf(this.truck); if (i >= 0) this.visitors.splice(i, 1); }
  /** The player is somewhere else now. */
  jump() { this.leave(); this.cleared?.clear(); this.pulled.clear(); this.tick = 0; const T = this.T; if (this.due(PLOW) && !T.cars.some((c) => c.job === PLOW) && Math.random() < 0.6) this.send(PLOW); }

  // ----------------------------------------------------- what one sees and hears --
  /** Snow off the right end of the blade, and salt from the plate behind. */
  private plows(c: Car) {
    const F = this.g.fx, r = Math.random, put = (f: number, s: number, y: number, vf: number, vs: number, vy: number, life: number, size: number, col: number, al: number, grow: number) => F.add(c.x + c.hx * f - c.hz * s, c.y + y, c.z + c.hz * f + c.hx * s, c.hx * vf - c.hz * vs, vy, c.hz * vf + c.hx * vs, life, size, col, al, grow, 9);
    if (U.uDeep.value > 0.012 || U.uSnow.value > 0.2) for (let k = 0; k < 2; k++) put(3.45 + 0.4 * r(), 1.2 - 0.5 * r(), 0.25 + 0.35 * r(), c.v * (0.7 + 0.3 * r()), 1.2 + 1.6 * r(), 0.8 + 1.3 * r(), 0.55, 0.16 + 0.2 * r(), 0xeef3f8, 0.75, 0.5);
    put(-3.95, 0.6 * (r() - 0.5), 0.42, c.v * 0.5 - 1.5, 5 * (r() - 0.5), 0.5, 0.5, 0.045, 0xf6f7f8, 0.9, 0);
  }
  private sounds(dt: number) {
    const { g, T } = this, m = (g.inside ? 0.25 : 1) * (1 - g.ambience.hush), P = g.player; this.wail -= dt; this.hum -= dt; if (m < 0.002) return;
    if (this.wail < 0) {
      this.wail = 0.5; let best: Car | null = null, near = 0; for (const c of T.cars) if (c.siren) { const k = audio.near(c.x, c.z, 420); if (k > near) { near = k; best = c; } }
      if (best) { // up and down once in four seconds; soft, for one hears it for a long time
        const l = 0.05 * (0.1 + 0.9 * near) * Math.min(1, near * 12) * m, d = Math.hypot(best.x - P.x, best.z - P.z) || 1, e = g.stage.camera.matrixWorld.elements, low = best.job === ENGINE ? 0.84 : 1, band = [900, 0.5] as const;
        audio.pan = Math.max(-0.7, Math.min(0.7, ((best.x - P.x) * e[0] + (best.z - P.z) * e[2]) / d)); this.wail = 3.9;
        audio.tone(560 * low, l, 0.5, 'triangle', 0, 1.6, 1260 * low, band); audio.tone(1260 * low, l, 0.7, 'triangle', 1.95, 1.5, 540 * low, band); audio.pan = 0;
      }
    }
    if (this.hum < 0) {
      this.hum = 0.8; for (const c of T.cars) if (c.job === PLOW && c.v > 2) { const l = audio.near(c.x, c.z, 75) * m; if (l > 0.01) audio.hiss(1500, 0.7, 0.05 * l, 0.6, 0, 0.4, 'bandpass', 1250); } else if (c.job === SWEEPER) { const l = audio.near(c.x, c.z, 60) * m; if (l > 0.01) audio.hiss(700, 0.5, 0.045 * l, 0.6, 0, 0.4); }
      const c = this.truck; if (this.lane) { const l = audio.near(c.x, c.z, 80) * m; if (l > 0.01) { audio.tone(c.packs ? 92 : 58 + 6 * c.v, 0.05 * l, 0.6, 'sawtooth', 0, 0.35, c.packs ? 84 : 58, [240, 0.6]); if (c.packs > 0.1 && c.packs < 0.9) audio.hiss(420, 2, 0.05 * l, 0.6, 0, 0.3); } }
    }
  }
}
const p0: [number, number] = [0, 0], p1: [number, number] = [0, 0];
