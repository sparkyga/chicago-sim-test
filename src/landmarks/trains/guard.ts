import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import type { Vehicle } from '../../game/vehicles';
import { EYE, HEIGHT, RADIUS } from '../../player/player';
import { DOOR, GAPE, SIDE } from './car';
import { Fleet, type Train } from './fleet';
import { EDGE, FLOOR, PITCH, type Pose } from './line';
import type { Station } from './station';

const ROOF = 3.62;
/** Metres from and to where the Brown Line to Kimball (0) crosses the Red tracks (2, 3) on the level. */
const JUNCTION: Record<number, [number, number]> = { 0: [6176, 6226], 2: [3311, 3350], 3: [1965, 2000] };

/** Keeps trains and everybody else apart: nobody walks through a train, trains brake for what is on the track,
 *  and whoever is still in the way ends up beside it, unharmed. */
export class Guard {
  private waits = new Map<number, { wait: number; horn: number }>();
  private quiet = 0;

  constructor(private g: Game, private fleet: Fleet, private stations: Station[]) {}

  /** `mine` is the train the player rides, or null. */
  update(dt: number, mine: Train | null) {
    if (!(dt > 0)) { if (!mine) this.climb(); return; }
    this.quiet = Math.max(0, this.quiet - dt);
    const { g, fleet } = this, P = g.player, G = g.garage, v = G.current, riding = !!mine;
    for (const tr of fleet.list) {
      if (tr.near > 170 && !tr.late) continue;
      let ahead = Infinity, who = 0;
      if (!riding && tr.near < 170) {
        const w = G.riding && v ? v : null;
        const a = this.ahead(tr, P.x, P.z, w ? w.y : P.y, w ? w.def.r + Math.max(...w.def.off.map(Math.abs)) : RADIUS, w ? w.def.r : RADIUS);
        if (a < ahead) { ahead = a; who = 1; }
      }
      if (v && !G.riding && tr.near < 170) { const a = this.ahead(tr, v.x, v.z, v.y, v.def.r + Math.max(...v.def.off.map(Math.abs)), v.def.r); if (a < ahead) { ahead = a; who = 2; } }
      this.brake(tr, ahead, dt, tr === mine && tr.halt >= 0 && !g.sites.live.has(`station:${tr.line.halts[tr.halt].id}:near`));
      if (ahead < 0.35 && ahead > -4) this.aside(tr, who);
      else if (!riding && tr.near < 30) this.apart(tr, dt);
    }
    if (this.waits.size > 40) this.waits.clear();
    if (!riding) this.climb();
  }

  /** Metres from the front of the train to something on its track, or Infinity. */
  private ahead(tr: Train, x: number, z: number, y: number, along: number, r: number) {
    const front = Fleet.carAt(tr, 0) + 7.3, n = tr.line.nearest(x, z, front + 40, 75);
    const h = tr.line.at(n.s, A).y;
    // On a platform only what reaches into the car's own width counts, not somebody at the edge.
    if (n.d > (y > h + 0.7 ? SIDE - 0.05 : SIDE + r - 0.06) || n.s < front - 4) return Infinity;
    if (y > h + 3.4 || y < h - 1.2) return Infinity;
    return n.s - along - front;
  }

  /** Slow the train's own time so that it stops short, sound the horn, then creep on. `stay` keeps it where it stands, until the platform has loaded. */
  private brake(tr: Train, ahead: number, dt: number, stay: boolean) {
    // A train that has been held up may in turn hold up the one behind it.
    let gap = stay ? 0 : Infinity;
    for (const o of this.fleet.list) if (o !== tr && o.line === tr.line && o.late > 0 && o.s > tr.s) gap = Math.min(gap, o.s - tr.s - ((o.cars + tr.cars) / 2) * PITCH - 12);
    // Held up, it no longer keeps to the timetable: it waits outside the level junction until that is free.
    const J = JUNCTION[tr.line.index], half = (tr.cars * PITCH) / 2, front = tr.s + half;
    if (J && tr.late > 1 && front < J[0] - 2 && front > J[0] - 160) for (const o of this.fleet.list) { const K = JUNCTION[o.line.index], h = (o.cars * PITCH) / 2; if (K && o.line !== tr.line && (o.line.index === 0 || tr.line.index === 0) && o.s + h > K[0] - 110 && o.s - h < K[1]) gap = Math.min(gap, J[0] - 3 - front); }
    const room = Math.min(ahead - 4, gap), base = Math.max(0.5, tr.line.speed(tr.t));
    if (room > 90 && tr.rate >= 1) return;
    let w = this.waits.get(tr.key);
    if (!w) this.waits.set(tr.key, (w = { wait: 0, horn: 0 }));
    w.horn -= dt;
    let want = Math.min(1, Math.sqrt(3 * Math.max(0, room)) / base);
    const speed = base * tr.rate;
    if (ahead < 75) {
      if (w.horn <= 0 && (speed > 0.6 || w.wait > 5)) { w.horn = 2.6; const h = tr.line.at(Fleet.carAt(tr, 0), A); audio.play('train-horn', Math.max(0.15, audio.near(h.x, h.z, 260)) * 1.6); }
      if (speed < 0.35) w.wait += dt;
      if (w.wait > 6 && gap > 5) want = Math.max(want, Math.min(1, 1.4 / base));
    } else w.wait = 0;
    const r = want < tr.rate ? Math.max(want, tr.rate - (3.4 * dt) / base) : Math.min(want, tr.rate + (0.9 * dt) / base);
    this.fleet.hold(tr, r > 0.999 ? 1 : r);
  }

  /** Move whatever the train has reached to a safe place next to it. */
  private aside(tr: Train, who: number) {
    const { g } = this, P = g.player, G = g.garage;
    if (who === 2) { G.retire(); if (!this.quiet) { this.quiet = 5; g.hud.say('The train needed the track. Your ride is put away; call it back any time.', 5); } return; }
    const id = G.riding ? G.current!.def.id : null, x = P.x, z = P.z;
    // The platform, if there is one here.
    let done = false;
    for (const st of this.stations) {
      const [lx, lz] = st.local(x, z), i = st.platOf(tr.line.index);
      if (i < 0 || Math.abs(lx) > 110 || Math.abs(lz) > 30) continue;
      const p = st.plan.plats[i];
      if (lx < p.from + 0.5 || lx > p.to - 0.5) continue;
      const [a, b] = st.span(p, lx), zz = p.lo === tr.line.index ? a + 0.9 : b - 0.9, [wx, wz] = st.world(lx, zz);
      if (id) G.forget();
      P.x = wx; P.z = wz; P.y = st.height(p, lx, zz);
      done = true;
    }
    const spot = done ? null : this.beside(x, z), stand = () => { if (spot) P.place(spot[0], spot[1]); P.vx = P.vy = P.vz = 0; P.autoRun = false; P.eyeY = P.y + EYE; g.rig.cut(); };
    if (id) G.forget();
    stand();
    // The ride comes along, unless the only room for it is on a track again.
    if (id && !done && G.summon(id) && G.current && !this.clear(G.current.x, G.current.z, 2.2)) { G.forget(); stand(); }
    audio.play('pop');
    if (!this.quiet) { this.quiet = 5; g.hud.say(id && !G.current ? 'The train had the right of way. No harm done; your ride is put away.' : 'The train had the right of way. No harm done.', 4); }
  }

  /** Is this place on the ground more than `far` from every track? */
  private clear(x: number, z: number, far: number) { const y = this.g.world.surface(x, z).y; return this.fleet.lines.every((l) => { const n = l.nearest(x, z); return n.d > far || Math.abs(l.at(n.s, A).y - y) > 4; }); }

  /** The closest open ground that is not on any track. */
  private beside(x: number, z: number): [number, number] | null {
    const { g } = this;
    for (let r = 2.6; r < 45; r += 1.6) for (let i = 0; i < 16; i++) { const a = i * 0.3927, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, s = g.openSpot(X, Z); if (s && Math.hypot(s[0] - X, s[1] - Z) < 0.1 && this.clear(X, Z, 2.5)) return s; }
    return g.openSpot(x, z);
  }

  /** Push the player, or what they ride, out of the sides of the cars. */
  private apart(tr: Train, dt: number) {
    const { g } = this, P = g.player, G = g.garage, v = G.riding ? G.current : null, walking = G.walking;
    const parts = v && !walking ? v.def.off : [0], r = v && !walking ? v.def.r : RADIUS, h = v && !walking ? v.def.h : HEIGHT;
    for (let i = 0; i < tr.cars; i++) {
      tr.line.car(Fleet.carAt(tr, i), Q);
      if (Math.hypot(P.x - Q.x, P.z - Q.z) > 16) continue;
      const c = Math.cos(Q.a), s = Math.sin(Q.a);
      for (const o of parts) {
        const [bx, bz] = v && !walking ? v.forward(o) : [P.x, P.z], by = v && !walking ? v.y : P.y, dx = bx - Q.x, dz = bz - Q.z, x = dx * c - dz * s, z = dx * s + dz * c, y = by - Q.y - Math.sin(Q.p) * x;
        const ax = Math.abs(x), az = Math.abs(z), hx = 7.3 + r, hz = SIDE + 0.02 + r;
        // Somebody next to the car's width, at the edge of a platform, is only ever moved sideways, and gently just before the front passes.
        const beside = az > SIDE - 0.05, early = beside && i === 0 && x > 0 && ax >= hx;
        if (ax >= hx + (early ? tr.v * 0.3 : 0) || az >= hz || y > ROOF + 0.02 || y + h < 0.45) continue;
        if (walking && tr.open > 0.5 && z * tr.side > 0 && Math.abs(ax - DOOR) < GAPE - 0.17 && tr.halt !== tr.line.halts.length - 1 && Math.abs(y - FLOOR) < 0.8) continue;
        if (y > ROOF - 0.7) { // on the roof: fine while it stands, but nobody rides up there
          const slide = tr.v > 0.8 ? (z < 0 ? -1 : 1) * 3 * dt : 0;
          this.shift(v && !walking ? v : null, s * slide, Q.y + ROOF + Math.sin(Q.p) * x, c * slide);
          continue;
        }
        const alongX = !beside && hx - ax < hz - az && (i === 0 || i === tr.cars - 1);
        const px = alongX ? Math.sign(x) * (hx - ax) : 0, pz = alongX ? 0 : (z < 0 ? -1 : 1) * (early ? Math.min(hz - az, 1.4 * dt) : hz - az);
        const dx1 = px * c + pz * s, dz1 = -px * s + pz * c, k = v && !v.grounded ? 1 : this.footing(bx, by, bz, dx1, dz1);
        if (k < 1 && !alongX && az + (hz - az) * k < SIDE - 0.05) { this.aside(tr, 1); return; } // no room at all beside it
        this.shift(v && !walking ? v : null, dx1 * k, null, dz1 * k);
      }
    }
  }

  /** How much of a push somebody can take without losing the floor: the bed of a track ends a hand before the place where a car would leave them, and nobody is pushed down to the street. */
  private footing(x: number, y: number, z: number, dx: number, dz: number) {
    const W = this.g.world, on = (k: number) => { const f = W.floor(x + dx * k, z + dz * k, y + 0.5); return f.y > y - 0.6; };
    if (on(1) || !on(0)) return 1;
    let a = 0, b = 1; for (let i = 0; i < 7; i++) { const k = (a + b) / 2; if (on(k)) a = k; else b = k; }
    return Math.max(0, a - 0.01 / Math.max(0.01, Math.hypot(dx, dz)));
  }

  private shift(v: Vehicle | null, dx: number, y: number | null, dz: number) {
    const P = this.g.player;
    P.x += dx; P.z += dz;
    if (y !== null) { P.y = y; P.vy = Math.max(0, P.vy); P.grounded = true; }
    if (!v) return;
    v.x += dx; v.z += dz;
    if (y !== null) { v.y = y; v.vy = Math.max(0, v.vy); v.grounded = true; }
    const l = Math.hypot(dx, dz);
    if (l > 1e-4) { const d = (v.vx * dx + v.vz * dz) / l; if (d < 0) { v.vx -= (d * dx) / l; v.vz -= (d * dz) / l; } }
    v.pose(0);
  }

  /** Somebody down on the track beside a platform can climb back up. */
  private climb() {
    const { g } = this, P = g.player;
    if (g.act || !g.garage.walking || P.swimming || !P.grounded) return;
    for (const st of this.stations) {
      if (Math.abs(P.x - st.plan.x) > 130 || Math.abs(P.z - st.plan.z) > 130) continue;
      const [x, z] = st.local(P.x, P.z);
      for (const p of st.plan.plats) {
        const X = Math.max(p.from + 0.5, Math.min(p.to - 0.5, x)), y = st.height(p, X, z);
        if (Math.abs(X - x) > 1.6 || y - P.y < 0.5 || y - P.y > 1.75) continue;
        const [a, b] = st.span(p, X);
        for (const [r, e, k] of [[p.lo, a, 1], [p.hi, b, -1]] as const) {
          if (r === undefined) continue;
          const d = (e - z) * k;
          if (d < -0.1 || d > 2 * EDGE + 0.5) continue;
          g.prompts.offer({ label: 'Climb onto the platform', dist: 1 + d * 0.3, act: () => { const [wx, wz] = st.world(X, e + 0.6 * k); P.x = wx; P.z = wz; P.y = st.height(p, X, e + 0.6 * k); P.vx = P.vy = P.vz = 0; audio.play('land', 0.4); } });
          return;
        }
      }
    }
  }
}

const A = { x: 0, y: 0, z: 0 }, Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 };
