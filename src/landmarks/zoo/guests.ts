import type { Motion } from '../../anim/clips';
import { chatting, PICTURE, remark, STANDS } from '../../anim/company';
import { SHADE } from '../../anim/habits';
import { chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { folk, People, WEAR, type Person } from '../../render/people';
import type { P2 } from './life';
import { WALKS } from './walks';

interface Guest {
  q: Person; w: number; /** Metres along the walk. */ s: number; dir: number; pace: number; side: number; wait: number;
  /** Who leads the way, or who comes along. A child is never alone. */
  boss: Guest | null; mate: Guest | null; kid: boolean;
  /** What they do where they stand: a movement for the upper body, since when, and how long. */
  act: Motion | null; t: number; long: number; next: number;
  /** While walking: seconds until one of two says something. */
  word: number; turn: number; say?: Motion | null; sayT: number;
  /** Whether they go on, or wait because somebody is in the way of one of them. */
  go?: boolean; held?: boolean;
}
/** Two who talk do it at the same time, whenever they came near. */
const together = (m: Motion): Motion => { const t0 = U.uTime.value; return { get length() { return m.length; }, loop: true, grips: m.grips, points: m.points, sample: (_, o) => m.sample(U.uTime.value - t0, o) }; };
const head = (q: Person) => ({ x: q.x, y: q.y + 1.5 * q.scale, z: q.z });
const LONG = WALKS.map((w) => { const l = [0]; for (let i = 1; i < w.length; i++) l.push(l[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); return l; });

/** Visitors strolling along the walks near the player. Never more than eight. */
export class Guests {
  private people = new People(8, 120, 22);
  readonly all: Guest[] = [];
  private clock = 0;

  /** `sights` lists what there is to look at from a place. */
  constructor(private g: Game, private sights: (x: number, z: number) => P2 | null) {
    this.people.root.name = 'zoo-guests';
    g.stage.scene.add(this.people.root);
    // Only those close by throw shadows.
    this.people.root.children[1].castShadow = false;
  }

  /** How many are about: a full house on a summer afternoon, a few in winter, nobody after closing. */
  private wanted() {
    const c = this.g.stage.conditions, h = chicagoHour(c.time), month = c.time.getUTCMonth(), winter = month === 11 || month < 2 || c.snowCover > 0.25;
    if (!this.g.settings.life || U.uNight.value > 0.45 || h < 9.5 || h >= (winter ? 17 : 18.5)) return 0;
    return Math.max(1, Math.round((winter ? 3 : month > 3 && month < 9 ? 8 : 6) * (1 - 0.6 * Math.min(1, c.rain * 1.5 + c.snow))));
  }

  private at(w: number, s: number, side: number): [number, number, number] {
    const W = WALKS[w], L = LONG[w];
    let i = 1;
    while (i < L.length - 1 && L[i] < s) i++;
    const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), dx = W[i][0] - W[i - 1][0], dz = W[i][1] - W[i - 1][1], l = Math.hypot(dx, dz) || 1;
    return [W[i - 1][0] + dx * t - (dz / l) * side, W[i - 1][1] + dz * t + (dx / l) * side, Math.atan2(-dx, -dz)];
  }

  private enter(first: boolean) {
    const { g } = this, P = g.player, cam = g.stage.camera;
    for (let i = 0; i < 24; i++) {
      const w = Math.floor(Math.random() * WALKS.length), s = Math.random() * LONG[w][LONG[w].length - 1], dir = Math.random() < 0.5 ? 1 : -1, side = dir * (0.3 + Math.random() * 0.5), [x, z] = this.at(w, s, side), d = Math.hypot(x - P.x, z - P.z), ahead = -(x - cam.position.x) * Math.sin(cam.rotation.y) - (z - cam.position.z) * Math.cos(cam.rotation.y);
      if (d < 14 || d > 95 || (!first && d < 62 && ahead > 0) || !g.world.isReady(x, z, 4) || this.all.some((o) => Math.hypot(o.q.x - x, o.q.z - z) < 4)) continue;
      const y = g.world.floor(x, z, g.world.surface(x, z).y + 0.6).y, c = g.stage.conditions, pair = this.all.length < this.wanted() - 1 && Math.random() < 0.55, kid = pair && Math.random() < 0.45, wet = c.rain > 0.3;
      if (g.world.collision.blocked(x, z, y + 0.6, y + 1.7)) continue;
      const cold = c.snowCover > 0.2 || c.time.getUTCMonth() > 9 || c.time.getUTCMonth() < 3, one = (boss: Guest | null, small: boolean): Guest => {
        const by = side + (side > 0 ? -1 : 1) * 0.72, [X, Z] = boss ? this.at(w, s, by) : [x, z], q = this.people.add({ x: X, y: g.world.floor(X, Z, y + 0.4).y, z: Z, lives: true, scale: small ? 0.64 + Math.random() * 0.12 : 0.94 + Math.random() * 0.12, folk: folk(Math.random, { cold }) });
        q.folk.wear &= ~WEAR.bag; // both hands have something to do
        if (wet && !boss && !(q.folk.wear & 17)) q.prop = 'paper';
        const o: Guest = { q, w, s, dir, pace: wet ? 1.55 + Math.random() * 0.25 : boss ? boss.pace : small ? 1 : 0.95 + Math.random() * 0.4, side: boss ? by : side, wait: 0, boss, mate: boss, kid: small, act: null, t: 0, long: 0, next: 0, word: 1 + Math.random() * 4, turn: 0, sayT: 0 };
        if (boss) boss.mate = o; this.all.push(o); return o;
      };
      const lead = one(null, false); if (pair) { if (kid) lead.pace = Math.min(lead.pace, 1.08); one(lead, kid); }
      if (Math.random() < 0.4 && !wet) this.stop(lead, 3 + Math.random() * 10);
      return;
    }
  }

  private leave(o: Guest) { for (const e of [o, o.mate]) { const i = e ? this.all.indexOf(e) : -1; if (e && i >= 0) { this.people.remove(e.q); this.all.splice(i, 1); } } }

  /** They stay for a while, both of them. */
  private stop(o: Guest, long: number) { for (const e of [o, o.mate]) if (e) { e.wait = long; e.act = null; e.t = 0; e.long = 0; e.next = 0.6 + Math.random() * 1.5; } }
  /** What to do next in front of a cage: look, point it out to somebody, take a picture, read the sign, talk about it. */
  private idea(o: Guest, chat: boolean): void {
    const c = this.g.stage.conditions, r = Math.random(), m = o.mate, set = (e: Guest, a: Motion, long: number) => { e.act = a; e.t = 0; e.long = long; };
    o.next = 2.5 + Math.random() * 4;
    if (c.rain > 0.3 && o.q.prop === 'paper') { set(o, STANDS.paper(), 1e3); return; }
    if (m && !o.boss && !o.kid && !m.kid && chat && r < 0.34) { const n = Math.floor(Math.random() * 3), long = 9 + Math.random() * 9; set(o, together(chatting(n, 0)), long); set(m, together(chatting(n, 1)), long); m.next = o.next; return; }
    if (r < (o.kid ? 0.75 : 0.5)) set(o, Math.random() < 0.6 ? STANDS.thereRight() : STANDS.thereLeft(), 4.2); else if (r < 0.72 && !o.kid) set(o, STANDS.picture(), PICTURE); else if (c.snowCover > 0.2 || c.time.getUTCMonth() === 0) set(o, STANDS.cold(), 9); else if (r < 0.8 && !c.rain && U.uNight.value < 0.05 && !o.kid) set(o, SHADE, SHADE.length); else set(o, STANDS.study(), 10);
  }

  update(dt: number, near: boolean, arrived: boolean) {
    const { g, all } = this, P = g.player, cam = g.stage.camera;
    if (!near) { for (const o of [...all]) this.leave(o); this.people.update(cam.position); return; }
    if ((this.clock -= dt) <= 0 || arrived) {
      this.clock = 0.5;
      const n = this.wanted();
      for (const o of [...all]) { const d = Math.hypot(o.q.x - P.x, o.q.z - P.z); if (d > 128 || (all.length > n && d > 45) || (n === 0 && g.settled && d > 30)) this.leave(o); }
      if (arrived) while (all.length > n) this.leave(all[0]);
      for (let i = arrived ? 8 : 1; i > 0 && all.length < n; i--) this.enter(arrived);
    }
    for (const o of all) {
      const { q } = o, dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz), L = LONG[o.w][LONG[o.w].length - 1];
      let yaw = q.yaw;
      const c = g.stage.conditions, boss = o.boss; q.look = null;
      if (o.wait > 0) {
        o.wait = Math.max(0, o.wait - dt); q.speed = 0; q.mode = 'stand'; q.style = undefined;
        const [ex, ez] = this.at(o.w, o.s + (o.mate ? (boss ? 0.44 : -0.44) : 0), Math.sign((boss ?? o).side) * 1.45), f = Math.hypot(ex - q.x, ez - q.z), k = f > 0.01 ? Math.min(1, (0.95 * dt) / f) : 0; // out of the way of the others
        q.x += (ex - q.x) * k; q.z += (ez - q.z) * k;
        const s = this.sights(q.x, q.z), there = f < 0.06, m = o.mate;
        if (s) { yaw = Math.atan2(q.x - s[0], q.z - s[1]); q.look = { x: s[0], y: q.y + 0.5, z: s[1] }; } else if (m) yaw = Math.atan2(q.x - m.q.x, q.z - m.q.z);
        if (!there) { q.mode = 'walk'; q.speed = 0.95; if (f > 0.3) yaw = Math.atan2(q.x - ex, q.z - ez); }
        o.t += dt;
        if (o.act && o.t > o.long) { o.act = null; o.t = 0; } else if (!o.act && there && o.t > o.next && o.wait > 4) this.idea(o, !m?.act);
        // A pointing arm makes the other one look there too, after a look at whoever says so. Two who talk turn to each other, half of the way.
        if (m && o.act && m.act && o.long === m.long && o.long > 8) { const to = Math.atan2(q.x - m.q.x, q.z - m.q.z); yaw += Math.atan2(Math.sin(to - yaw), Math.cos(to - yaw)) * 0.6; q.look = head(m.q); } else if (m && !o.act && m.act && m.t < 1.1 && m.t > 0.4) q.look = head(m.q);
        q.over = o.act; q.prop = q.prop === 'paper' ? 'paper' : o.act === STANDS.picture() ? 'phone' : null;
      } else {
        o.act = q.prop === 'paper' && c.rain > 0.15 ? STANDS.paper() : null; if (q.prop === 'phone' || (q.prop === 'paper' && !o.act)) q.prop = null;
        q.style = c.rain > 0.3 ? 'hurried' : c.snowCover > 0.2 || c.time.getUTCMonth() === 0 ? 'cold' : undefined;
        if (boss) { o.s = boss.s + boss.dir * (o.kid ? 0.35 * Math.sin(U.uTime.value * 0.5 + q.phase * 9) : 0.02); o.dir = boss.dir; o.side = boss.side + (boss.side > 0 ? -1 : 1) * 0.72; o.w = boss.w; } // beside whoever leads; a child sometimes ahead and sometimes behind
        const [, , a] = this.at(o.w, o.s, o.side), h = a + (o.dir < 0 ? Math.PI : 0), fx = -Math.sin(h), fz = -Math.cos(h), m = o.mate;
        yaw = h;
        const slow = all.some((r) => { const ux = r.q.x - q.x, uz = r.q.z - q.z; return r !== o && r !== m && !r.wait && Math.hypot(ux, uz) < 1 && ux * fx + uz * fz > 0.3 && r.dir === o.dir; }), shut = d < 1.5 && dx * fx + dz * fz > 0;
        if (!boss) {
          o.go = !shut && !slow && !(m && m.held);
          if (o.go) {
            o.s += o.dir * o.pace * dt;
            if (o.s < 0.5 || o.s > L - 0.5) { o.dir = o.s < 0.5 ? 1 : -1; o.s = Math.min(L - 0.5, Math.max(0.5, o.s)); o.side = -o.side; }
            if (c.rain < 0.3 && Math.random() < dt / 16 && !all.some((r) => r !== o && r !== m && Math.hypot(r.q.x - q.x, r.q.z - q.z) < 2.6) && this.sights(q.x, q.z)) this.stop(o, 8 + Math.random() * 14);
          }
          // Two on the way say something now and then, one after the other.
          if (m && !m.kid && !q.prop && !m.q.prop) { o.word -= dt; if (o.word < 0) { const w = remark(Math.floor(Math.random() * 40)), e = (o.turn = 1 - o.turn) ? o : m; e.say = w.motion; e.sayT = w.length; o.word = w.length + 0.4 + Math.random() * 5; } }
        } else o.held = shut;
        if ((boss ?? o).go) {
          const [x, z] = this.at(o.w, o.s, o.side), k = Math.min(1 - Math.exp(-8 * dt), ((q.speed + 1.1) * dt) / (Math.hypot(x - q.x, z - q.z) || 1)); // where the walk ends they change sides at their own pace
          q.x += (x - q.x) * k; q.z += (z - q.z) * k; q.y = g.world.floor(q.x, q.z, q.y + 0.6).y; q.mode = 'walk'; q.speed = (boss ?? o).pace;
        } else { q.mode = 'stand'; q.speed = 0; }
        if (o.say && (o.sayT -= dt) < 0) o.say = null;
        q.over = o.say ?? o.act; if (m && (o.say || (m.say && m.sayT > 0.6))) q.look = head(m.q);
      }
      const note = g.passing.mind(q, dt, false, !!q.prop); if (note) { q.look = note.look; if (note.over) q.over = note.over; }
      const t = Math.atan2(Math.sin(yaw - q.yaw), Math.cos(yaw - q.yaw));
      q.yaw += t * (1 - Math.exp(-6 * dt));
      if (d < 0.62 && d > 1e-3 && Math.abs(P.y - q.y) < 1.5 && !g.act && g.garage.walking) { P.x += (dx / d) * (0.62 - d); P.z += (dz / d) * (0.62 - d); }
    }
    this.people.update(cam.position);
  }
}
