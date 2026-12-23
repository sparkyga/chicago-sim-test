import { chicagoHour } from '../../core/clock';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { folk, People, type Mode, type Person } from '../../render/people';
import type { P2 } from './life';
import { WALKS } from './walks';

interface Guest { q: Person; w: number; /** Metres along the walk. */ s: number; dir: number; pace: number; side: number; wait: number; look: Mode }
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
    if (U.uNight.value > 0.45 || h < 9.5 || h >= (winter ? 17 : 18.5)) return 0;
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
      const y = g.world.floor(x, z, g.world.surface(x, z).y + 0.6).y, c = g.stage.conditions, kid = Math.random() < 0.2;
      if (g.world.collision.blocked(x, z, y + 0.6, y + 1.7)) continue;
      const q = this.people.add({ x, y, z, scale: kid ? 0.66 + Math.random() * 0.1 : 0.94 + Math.random() * 0.12, folk: folk(Math.random, { cold: c.snowCover > 0.2 || c.time.getUTCMonth() > 9 || c.time.getUTCMonth() < 3 }) });
      this.all.push({ q, w, s, dir, pace: 0.95 + Math.random() * 0.45, side, wait: Math.random() < 0.4 ? 3 + Math.random() * 10 : 0, look: 'stand' });
      return;
    }
  }

  private leave(o: Guest) { this.people.remove(o.q); this.all.splice(this.all.indexOf(o), 1); }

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
      if (o.wait > 0) {
        o.wait = Math.max(0, o.wait - dt); q.speed = 0; q.mode = o.look;
        const [ex, ez] = this.at(o.w, o.s, Math.sign(o.side) * 1.45), k = 1 - Math.exp(-1.6 * dt); // out of the way of the others
        q.x += (ex - q.x) * k; q.z += (ez - q.z) * k;
        const s = d < 2.6 ? ([P.x, P.z] as P2) : this.sights(q.x, q.z);
        if (s) yaw = Math.atan2(q.x - s[0], q.z - s[1]);
      } else {
        const [, , a] = this.at(o.w, o.s, o.side), h = a + (o.dir < 0 ? Math.PI : 0), fx = -Math.sin(h), fz = -Math.cos(h);
        yaw = h;
        const slow = all.some((r) => { const ux = r.q.x - q.x, uz = r.q.z - q.z; return r !== o && !r.wait && Math.hypot(ux, uz) < 1 && ux * fx + uz * fz > 0.3 && r.dir === o.dir; });
        if (d < 1.5 && dx * fx + dz * fz > 0) { q.mode = 'stand'; q.speed = 0; } else if (slow) { q.speed = 0; q.mode = 'stand'; } else {
          o.s += o.dir * o.pace * dt;
          if (o.s < 0.5 || o.s > L - 0.5) { o.dir = o.s < 0.5 ? 1 : -1; o.s = Math.min(L - 0.5, Math.max(0.5, o.s)); o.side = -o.side; }
          const [x, z] = this.at(o.w, o.s, o.side), k = 1 - Math.exp(-8 * dt);
          q.x += (x - q.x) * k; q.z += (z - q.z) * k; q.y = g.world.floor(q.x, q.z, q.y + 0.6).y; q.mode = 'walk'; q.speed = o.pace;
          if (Math.random() < dt / 16 && !all.some((r) => r !== o && Math.hypot(r.q.x - q.x, r.q.z - q.z) < 2.2) && this.sights(q.x, q.z)) { o.wait = 6 + Math.random() * 12; o.look = (['stand', 'stand', 'point', 'phone'] as const)[Math.floor(Math.random() * 4)]; }
        }
      }
      const t = Math.atan2(Math.sin(yaw - q.yaw), Math.cos(yaw - q.yaw));
      q.yaw += t * (1 - Math.exp(-6 * dt));
      if (d < 0.62 && d > 1e-3 && Math.abs(P.y - q.y) < 1.5 && !g.act && g.garage.walking) { P.x += (dx / d) * (0.62 - d); P.z += (dz / d) * (0.62 - d); }
    }
    this.people.update(cam.position);
  }
}
