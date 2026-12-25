import type { Motion } from '../anim/clips';
import { weather } from '../anim/fidgets';
import { FLINCH } from '../anim/habits';
import type { Person } from '../render/people';
import type { Game } from './game';
import { BACK } from './manners';

/** What the player is to somebody who only happens to be there: worth a glance from close by, now and then a nod, a start when they race past, a look up when they fly. And whoever is nearest waves back.
 *  Nobody turns round for it, and nobody does it twice in a row. For riders of the L, visitors of the zoo and audiences; those with names have `Manners`. */
interface Mind { /** Seconds until they take notice again. */ rest: number; /** Seconds since they noticed, or below 0 until they do; -9 for not at all. */ t: number; long: number; what: 'see' | 'sky' | 'jump' | 'wave' | ''; nod: boolean; head: [number, number, number] }
/** Filled again for everybody: read it at once. */
export interface Notice { look: { x: number; y: number; z: number } | null; over: Motion | null }

const { atan2, hypot, abs, sin, cos, max } = Math, OUT: Notice = { look: null, over: null };
export class Passing {
  private minds = new WeakMap<Person, Mind>();
  /** Who was asked lately, for a wave. */
  private seen = new Map<Person, { sits: boolean; at: number }>(); private now = 0;
  private eye = { x: 0, y: 0, z: 0 };

  constructor(private g: Game) {
    // What people do while they stand goes by the sky, if there is one over them.
    let sky = 0; g.each.push((dt) => { if ((sky -= dt) > 0) return; sky = 1; const C = g.stage.conditions, P = g.player, open = g.world.ceiling(P.x, P.z, P.y + 1.8) === Infinity; weather(open && C.rain > 0.2 ? 'rain' : open && (C.snow > 0.1 || C.snowCover > 0.3) ? 'cold' : ''); });
    g.each.push((dt) => { this.now += dt; for (const [p, s] of this.seen) if (this.now - s.at > 0.5) this.seen.delete(p); });
    g.onEmote.push((id) => { if (id === 'wave') this.wave(); });
  }

  /** Call it for everybody within some metres of the player, every frame. `sits` for those who have no legs free, `busy` for hands that hold something. Gives what they look at and do with their hands because of the player, or null. */
  mind(p: Person, dt: number, sits: boolean, busy = false): Notice | null {
    const P = this.g.player, dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz), up = P.y - p.y;
    if (d > 45 || !(dt > 0)) return null;
    let m = this.minds.get(p); if (!m) this.minds.set(p, (m = { rest: 1 + 6 * ((p.phase * 5.3) % 1), t: -9, long: 0, what: '', nod: false, head: [0, 0, 0] }));
    if (d < 9) { const s = this.seen.get(p); if (s) { s.at = this.now; s.sits = sits; } else this.seen.set(p, { sits, at: this.now }); }
    const a = abs(atan2(sin(atan2(-dx, -dz) - p.yaw), cos(atan2(-dx, -dz) - p.yaw))), v = hypot(P.vx, P.vz);
    m.rest -= dt;
    if (!m.what) {
      if (abs(up) < 2 && d < 1.7 && v > 6.2 && a < 2.4 && m.rest < 8 && !this.g.garage.riding) this.start(m, sits || busy ? 'see' : 'jump', 0.02, 1.3);
      else if (m.rest <= 0 && abs(up) < 1.6 && d < 2.9 && a < 1.7) this.start(m, 'see', -0.2 - 0.6 * p.phase, 1.2 + 0.9 * p.phase);
      else if (m.rest <= 0 && up > 5 && up < 60 && !this.g.act && !P.grounded && a < 2.2 && this.g.world.ceiling(p.x, p.z, p.y + 1.8) > p.y + 25) this.start(m, 'sky', -0.3 - 0.8 * p.phase, 2.6);
      if (!m.what) return null;
    }
    m.t += dt;
    if (m.t > m.long || (m.what === 'see' && d > 7)) { m.rest = 14 + 24 * p.phase; m.what = ''; m.nod = false; if (p.nod === m.head) p.nod = null; return null; }
    if (m.t < 0) return null;
    this.eye.x = P.x; this.eye.y = P.y + 1.55; this.eye.z = P.z;
    OUT.look = this.eye; OUT.over = m.what === 'jump' ? FLINCH : m.what === 'wave' && !sits && !busy ? BACK : null;
    // Good day. Or a smile, for all one can see from here.
    if (m.nod || (m.what === 'wave' && !OUT.over)) { const k = max(0, sin(((m.t - 0.45) / 0.5) * Math.PI)) * (m.t < 0.95 ? 1 : 0); p.nod = m.head; m.head[1] = 0.2 * k; } else if (p.nod === m.head) p.nod = null;
    return OUT;
  }
  private start(m: Mind, what: Mind['what'], t: number, long: number) { m.what = what; m.t = t; m.long = long; m.nod = what === 'see' && t < -0.45; }

  /** The nearest one who looks this way more or less answers. */
  private wave() {
    const P = this.g.player; let best: Person | null = null, bd = 8;
    for (const p of this.seen.keys()) { const dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz), a = abs(atan2(sin(atan2(-dx, -dz) - p.yaw), cos(atan2(-dx, -dz) - p.yaw))); if (d < bd && a < 2 && abs(P.y - p.y) < 3) { bd = d; best = p; } }
    const m = best && this.minds.get(best); if (m) this.start(m, 'wave', -0.45, 2.7);
  }
}
