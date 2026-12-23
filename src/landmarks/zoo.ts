import { audio } from '../core/audio';
import { chicagoHour } from '../core/clock';
import type { Game } from '../game/game';
import { U } from '../render/materials';
import { inRing } from '../world/collision';
import { body, kindOf, LOOKS, out, type KindId } from './zoo/kinds';
import type { Env, P2 } from './zoo/life';
import { greathall, lionhouse } from './zoo/lionhouse';
import { FELLED, HIDDEN } from './zoo/pens';
import { Zone, ZONES, type Meeting } from './zoo/zones';

/** Middle of the zoo, and how far out anything of it matters. */
const MID = { x: 1365, z: -60 }, FAR = 720;
const HELLO_XP = 10, NEED = 10;

/** Lincoln Park Zoo: enclosures, animals to greet, the Lion House, the farm and the carousel. */
export function zoo(g: Game) { new Zoo(g); }

class Zoo {
  readonly zones = new Map<string, Zone>();
  readonly env: Env = { x: 0, y: 0, z: 0, still: 0, night: false, near: (x, z, r) => audio.near(x, z, r) };
  private cold = false;
  private made = 0;
  private clock = 0;
  private told = new Map<Meeting, number>();
  private now = 0;

  constructor(readonly g: Game) {
    const spot = ([x, z]: P2, r: number): P2[] => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
    for (const p of FELLED) g.world.clearing(spot(p, 0.4), { furniture: false, cars: false });
    for (const p of HIDDEN) g.world.clearing(spot(p, 2.5), { trees: false, furniture: false, cars: false, buildings: true });
    for (const p of ZONES) g.sites.add({ id: `zoo-${p.id}`, x: p.x, z: p.z, r: p.r, build: () => {
      const z = new Zone(g, p.x, p.z);
      p.make(z);
      const b = z.done(p.reach, this.env), drop = b.dispose;
      this.zones.set(p.id, z);
      z.greet = (m, kind) => { const n = this.nearest(m, kind); if (n) { n[0].greet(this.env); this.met(kind); } };
      this.roster(true);
      return { ...b, dispose: () => { this.zones.delete(p.id); drop?.(); } };
    } });
    g.sites.add({ id: 'zoo-lionhouse', x: 1382.4, z: -150.6, r: 'chunk', build: () => lionhouse(g) }, { id: 'zoo-hall', x: 1382, z: -158, r: 78, build: () => greathall(g) });
    g.each.push((dt) => this.frame(dt));
    g.onEmote.push((id) => { if (id === 'wave') this.wave(); });
  }

  private frame(dt: number) {
    const { g, env: e } = this, P = g.player;
    if (Math.hypot(P.x - MID.x, P.z - MID.z) > FAR) return;
    // Make the bodies ahead of time, one per frame.
    if (this.made < LOOKS.length && g.settled) { const [id, i] = LOOKS[this.made++]; body(id, i); }
    if (dt <= 0) return;
    this.now += dt;
    const v = Math.hypot(P.vx, P.vz);
    e.x = P.x; e.y = P.y; e.z = P.z;
    e.still = v < 0.6 ? e.still + dt : Math.max(0, e.still - dt * 3);
    if ((this.clock -= dt) <= 0) { this.clock = 1; this.roster(false); }
    if (!this.zones.size || !g.settled || !g.input.active) return;
    this.greetings();
  }

  /** Who is out: by the hour and the season. Animals come and go where nobody is looking. */
  private roster(first: boolean) {
    const { g, env: e } = this, c = g.stage.conditions, hour = chicagoHour(c.time), month = c.time.getUTCMonth();
    e.night = U.uNight.value > 0.5 && (hour >= 17 || hour < 8);
    this.cold = c.snowCover > 0.25 || month === 11 || month < 2;
    const cam = g.stage.camera;
    for (const z of this.zones.values()) z.cold = this.cold;
    for (const z of this.zones.values()) for (const { kind, a } of z.animals) {
      const away = !out(kind, e.night, this.cold);
      if (away === a.away) continue;
      const dx = a.x - cam.position.x, dz = a.z - cam.position.z, d = Math.hypot(dx, dz), ahead = -dx * Math.sin(cam.rotation.y) - dz * Math.cos(cam.rotation.y);
      if (!first && d < 60 && ahead > 0 && this.now - this.jump > 2) continue;
      a.away = away;
      a.beast.size = away ? 0 : a.size;
    }
    const h = c.time.getTime();
    if (Math.abs(h - this.last) > 900000) this.jump = this.now;
    this.last = h;
  }
  private last = 0;
  private jump = -9;

  /** Prompts at the fences. */
  private greetings() {
    const { g, env: e } = this;
    if (g.act || !g.garage.walking) return;
    for (const z of this.zones.values()) for (const m of z.meetings) {
      const inside = inRing(m.grounds ?? m.yard.ring, e.x, e.z), d = inside ? 0 : away(m.lines, e.x, e.z);
      if (d > 2.6) continue;
      for (const kind of m.kinds) {
        const near = this.nearest(m, kind);
        if (!near) continue;
        const [a, dist] = near;
        if (inside && dist > 3) continue;
        const met = !!g.store.data.counts[`zoo:${kind}`];
        g.prompts.offer({ label: `Say hello to the ${kindOf(kind).name}`, dist: (inside ? dist * 0.5 : d) + (met ? 0.5 : 0) + Math.min(0.3, dist * 0.004), act: () => { a.greet(e); this.met(kind); } });
      }
      if (inside && !m.open) g.prompts.offer({ label: 'Ask the keeper to let you out', dist: 2.2, act: () => this.letOut(m) });
      if (!m.animals.some((a) => !a.away) && this.now - (this.told.get(m) ?? -99) > 90 && e.still > 0.8) {
        this.told.set(m, this.now);
        const n = m.kinds.map((k) => plural(kindOf(k).name)).join(' and ');
        g.hud.say(`The ${n} are in for the ${this.cold && !out(m.kinds[0], false, true) ? 'winter' : 'night'}.`, 4);
      }
    }
  }

  private nearest(m: Meeting, kind: KindId) {
    let best: [Meeting['animals'][number], number] | null = null;
    for (const a of m.animals) if (!a.away && a.kind === kind) { const d = Math.hypot(a.x - this.env.x, a.z - this.env.z); if (!best || d < best[1]) best = [a, d]; }
    return best;
  }

  /** The first hello to each kind counts. */
  private met(kind: KindId) {
    const { g } = this, c = g.store.data.counts, k = `zoo:${kind}`;
    if (!c[k]) {
      c[k] = 1;
      c.animals = (c.animals ?? 0) + 1;
      g.store.touch();
      g.progress.gain(HELLO_XP, `Said hello to the ${kindOf(kind).name}`);
    }
    if (c.animals >= NEED) g.quests.complete('zoo');
  }

  /** Waving works as well as words. */
  private wave() {
    const e = this.env;
    for (const z of this.zones.values()) for (const m of z.meetings) if (inRing(m.grounds ?? m.yard.ring, e.x, e.z) || away(m.lines, e.x, e.z) < 4) for (const kind of m.kinds) { const n = this.nearest(m, kind); if (n) { n[0].greet(e); this.met(kind); return; } }
  }

  private letOut(m: Meeting) { const [x, z, yaw] = m.out; this.g.arrive(x, z, yaw); this.g.hud.say('A keeper shows you out. No questions asked.', 3.5); }
}

const plural = (n: string) => (n.endsWith('ch') ? `${n}es` : `${n}s`);
/** Distance from a point to the nearest of some lines. */
function away(lines: P2[][], x: number, z: number) {
  let b = Infinity;
  for (const l of lines) for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], ex = l[i][0] - ax, ez = l[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); b = Math.min(b, (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2); }
  return Math.sqrt(b);
}
