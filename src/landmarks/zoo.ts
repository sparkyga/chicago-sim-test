import { View } from '../anim/view';
import { audio } from '../core/audio';
import { chicagoHour } from '../core/clock';
import { talk } from '../core/murmur';
import type { Game } from '../game/game';
import type { Built } from '../game/sites';
import { EYE, RADIUS } from '../player/player';
import { U } from '../render/materials';
import { WEAR } from '../render/people';
import { inRing } from '../world/collision';
import { CAST } from './moo/talk';
import { cow as line, LOSSES } from './ruth/otto';
import { barns } from './zoo/barns';
import { CAROUSEL, carveNext, Ride, terrace } from './zoo/carousel';
import { body, far, kindOf, LOOKS, out, type KindId } from './zoo/kinds';
import { Guests } from './zoo/guests';
import type { Env, P2 } from './zoo/life';
import { Lights } from './zoo/lights';
import { greathall, hall, lionhouse, LOOP } from './zoo/lionhouse';
import { MOATS } from './zoo/lions';
import { ASHORE, FELLED, HIDDEN, HOUSES, LET_OUT, PENS, type PenId } from './zoo/pens';
import { ASIDE, BASIN } from './zoo/seapool';
import { VOICES } from './zoo/voices';
import { Zone, ZONES, type Meeting } from './zoo/zones';

/** Middle of the zoo, and how far out anything of it matters. */
const MID = { x: 1365, z: -60 }, FAR = 720;
const HELLO_XP = 10, NEED = 10;
/** How far from a fence people can still say hello: enough to do it while reading the sign. */
const REACH = 3;
/** Enclosures people do not belong in, moats and ponds included, and where they are let out. */
/** The keepers' yard along the Antelope and Zebra House. There are pens on all sides of it. */
const YARD: P2[] = [[1453.4, 84.2], [1460.4, 84.2], [1460.4, 97.4], [1459.6, 97.4], [1459.8, 116], [1464, 114.6], [1471.4, 114.8], [1471.4, 122.8], [1459.6, 122.8], [1456, 115.6], [1455.8, 107.8], [1444.2, 107.6], [1440.3, 104.4], [1455.6, 104.6], [1455.4, 97.4], [1453.4, 97.4]];
const CLOSED: [P2[], [number, number, number]][] = [...Object.entries({ ...LET_OUT, ...ASHORE }).map(([id, out]): [P2[], [number, number, number]] => [PENS[id as PenId].ring as P2[], out]), [MOATS.lionW, LET_OUT.lionW], [MOATS.lionE, LET_OUT.lionE], [BASIN, ASIDE], [YARD, LET_OUT.kangaroo]];

/** Floors on closed sides, well above the ground: the carousel's terrace and the glass pavilion. */
const RAISED = [HOUSES.carousel as P2[], LOOP.map(([a, b]) => hall(a, b))].map((r) => new Float32Array(r.flat()));

/** Lincoln Park Zoo: enclosures, animals to greet, the Lion House, the farm and the carousel. */
export function zoo(g: Game) { Object.assign(g, { zoo: new Zoo(g) }); }

class Zoo {
  readonly zones = new Map<string, Zone>();
  readonly env: Env = { x: 0, y: 0, z: 0, still: 0, night: false, near: (x, z, r) => audio.near(x, z, r), view: new View(), few: false };
  private cold = false;
  private made = 0; private frames = 0;
  private clock = 0;
  private told = new Map<Meeting, number>();
  private now = 0;
  readonly lights: Lights;
  readonly guests: Guests;
  private near = false;
  private at: P2 = [NaN, NaN];
  private roar = 40; private murmur = 12;
  /** Seconds in which someone who has just arrived is still put on the right floor. */
  private fresh = 0;

  constructor(readonly g: Game) {
    const spot = ([x, z]: P2, r: number): P2[] => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
    for (const p of FELLED) g.world.clearing(spot(p, 0.4), { furniture: false, cars: false });
    for (const [ring, out] of CLOSED) g.world.enclose(ring, out);
    for (const p of HIDDEN) g.world.clearing(spot(p, 2.5), { trees: false, furniture: false, cars: false, buildings: true });
    // A place waits until all the ground it stands on has loaded, or its fences would be at the wrong height.
    const once = (id: string, x: number, z: number, r: number, make: () => Built) => (): Built => (g.world.isReady(x, z, r) ? make() : { update: () => { if (g.world.isReady(x, z, r)) g.sites.drop(id); }, waits: () => g.world.awaits(x, z, r) });
    for (const p of ZONES) g.sites.add({ id: `zoo-${p.id}`, x: p.x, z: p.z, r: p.r, build: once(`zoo-${p.id}`, p.x, p.z, p.r * 0.85, () => {
      const z = new Zone(g, p.x, p.z);
      p.make(z);
      const b = z.done(p.reach, this.env), drop = b.dispose;
      this.zones.set(p.id, z);
      z.greet = (m, kind) => { const n = this.nearest(m, kind); if (n) this.hail(n[0], kind); };
      this.roster(true);
      return { ...b, dispose: () => { this.zones.delete(p.id); drop?.(); } };
    }) });
    g.sites.add({ id: 'zoo-lionhouse', x: 1382.4, z: -150.6, r: 'chunk', build: () => lionhouse(g) }, { id: 'zoo-hall', x: 1382, z: -158, r: 78, build: () => greathall(g) });
    g.sites.add({ id: 'zoo-terrace', x: CAROUSEL.x, z: CAROUSEL.z, r: 'chunk', build: once('zoo-terrace', CAROUSEL.x, CAROUSEL.z, 40, () => terrace(g)) }, { id: 'zoo-barns', x: 1364, z: 312, r: 'chunk', build: once('zoo-barns', 1364, 312, 78, () => barns(g)) }, { id: 'zoo-ride', x: CAROUSEL.x, z: CAROUSEL.z, r: 95, build: () => new Ride(g).built });
    this.lights = new Lights(g);
    this.guests = new Guests(g, (x, z) => this.sight(x, z));
    staff(g);
    g.each.push((dt) => this.frame(dt));
    g.onEmote.push((id) => { if (id === 'wave') this.wave(); });
  }

  private frame(dt: number) {
    const { g, env: e } = this, P = g.player, near = Math.hypot(P.x - MID.x, P.z - MID.z) < FAR;
    if (!near) { if (this.near) { this.near = false; this.lights.update(false); this.guests.update(0, false, false); } this.at = [P.x, P.z]; return; }
    this.near = true;
    let arrived = false;
    if (g.settled) { arrived = !(Math.hypot(P.x - this.at[0], P.z - this.at[1]) < 20); const out = arrived && g.garage.walking ? g.world.enclosed(P.x, P.z) : null; if (out) g.arrive(...out); this.at = [P.x, P.z]; }
    // Make the bodies ahead of time: one every third frame, or as many as fit while a teleport is loading.
    if (this.made < 1e9 && !(g.settled && ++this.frames % 3)) for (const t0 = performance.now(), n = LOOKS.length; this.made < 1e9;) {
      if (this.made < n * 2) { const [id, i] = LOOKS[Math.floor(this.made / 2)]; if (this.made++ % 2) far(id, i); else body(id, i); } else if (!carveNext()) this.made = 1e9;
      if (g.settled || performance.now() - t0 > 9) break;
    }
    this.now += dt;
    if (arrived) this.fresh = 4;
    // A teleport ends on the ground, which here is underneath, or on the roof.
    if (this.fresh > 0) {
      this.fresh -= Math.min(dt, 0.1);
      if (g.settled && g.garage.walking && !g.act && RAISED.some((r) => inRing(r, P.x, P.z))) {
        const y = g.world.surface(P.x, P.z).y, f = g.world.floor(P.x, P.z, y + 3).y;
        if (f > y + 0.35 && (P.y < f - 0.35 || P.y > f + 2.5)) { P.y = f; P.vy = 0; P.eyeY = f + EYE; g.rig.cut(); }
      }
    }
    const v = Math.hypot(P.vx, P.vz);
    e.x = P.x; e.y = P.y; e.z = P.z; e.view.look(g.stage.camera); e.few = g.input.touch || g.world.lite;
    e.still = v < 0.6 ? e.still + dt : Math.max(0, e.still - dt * 3);
    if ((this.clock -= dt) <= 0 || arrived) { this.clock = 0.5; this.roster(arrived); this.lights.update(true); }
    this.guests.update(dt, true, arrived);
    this.voices(dt);
    if (!this.zones.size || !g.settled || !g.input.active) return;
    this.crowd();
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
      const away = a.called || !out(kind, e.night, this.cold);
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

  /** What there is to see from a place: the nearest animal, if it is close enough to look at. */
  private sight(x: number, z: number): P2 | null {
    let b: P2 | null = null, bd = 26;
    for (const q of this.zones.values()) { if (Math.hypot(q.x - x, q.z - z) > 160) continue; for (const { a } of q.animals) if (!a.away) { const d = Math.hypot(a.x - x, a.z - z); if (d < bd) { bd = d; b = [a.x, a.z]; } } }
    return b;
  }

  /** A roar now and then that carries over the park, and small sounds from close by. */
  private voices(dt: number) {
    const { g, env: e } = this;
    if (!g.settled || !g.input.active) return;
    if ((this.roar -= dt) <= 0) {
      this.roar = (e.night ? 200 : 100) + Math.random() * 160;
      const l = this.zones.get('lions')?.animals.find((q) => q.kind === 'lion' && !q.a.away && !q.a.asleep && q.a.body.model.triangles > 2000)?.a;
      if (l) l.greet(e); else VOICES.lion(audio.near(1360, -164, 700) * 0.8);
    }
    if (e.night || (this.murmur -= dt) > 0) return;
    this.murmur = 9 + Math.random() * 22;
    const all = [...this.zones.values()].flatMap((z) => z.animals).filter(({ kind, a }) => kind !== 'lion' && !a.away && !a.asleep && Math.hypot(a.x - e.x, a.z - e.z) < Math.min(40, a.h.range * 0.7));
    if (all.length) { const { a } = all[Math.floor(Math.random() * all.length)]; VOICES[a.h.voice](audio.near(a.x, a.z, a.h.range) * 0.45); }
  }

  /** Nobody walks through an animal. */
  private crowd() {
    const { g } = this, P = g.player;
    if (g.act || !g.garage.walking) return;
    for (const z of this.zones.values()) for (const { a } of z.animals) {
      const s = a.shove(P.x, P.y, P.z, RADIUS);
      if (!s) continue;
      const l = Math.hypot(...s), nx = s[0] / l, nz = s[1] / l, v = P.vx * nx + P.vz * nz;
      P.x += s[0]; P.z += s[1];
      if (v < 0) { P.vx -= v * nx; P.vz -= v * nz; }
    }
  }

  /** Prompts at the fences. */
  private greetings() {
    const { g, env: e } = this;
    if (g.act || !g.garage.walking) return;
    for (const z of this.zones.values()) for (const m of z.meetings) {
      const inside = inRing(m.grounds ?? m.yard.ring, e.x, e.z), d = inside ? 0 : away(m.lines, e.x, e.z);
      if (d > REACH) continue;
      for (const kind of m.kinds) {
        const near = this.nearest(m, kind);
        if (!near) continue;
        const [a, dist] = near;
        if (inside && dist > 3) continue;
        // Two kinds in one yard: the board one is reading comes first, then whoever has not been greeted.
        const met = !!g.store.data.counts[`zoo:${kind}`], reading = m.kinds.length > 1 && z.kit.boards.some(([x, w, n]) => n === kind && Math.hypot(x - e.x, w - e.z) < 2);
        g.prompts.offer({ label: `Say hello to the ${kindOf(kind).name}`, dist: (inside ? dist * 0.5 : d) + (met ? 0.5 : 0) - (reading ? 0.9 : 0) + Math.min(0.3, dist * 0.004), act: () => this.hail(a, kind) });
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

  /** It answers. The pig has said moo ever since somebody sat in the barn with their eyes shut. */
  private hail(a: Meeting['animals'][number], kind: KindId) {
    const moo = kind === 'pig' && this.g.quests.has('moo') && !a.sound(this.env) && a.hello < 0; a.greet(this.env, moo); if (moo) talk(this.g, 'The pig', 'Moo.', CAST.pig.voice, [a.x, a.z]);
    this.met(kind);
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
    for (const z of this.zones.values()) for (const m of z.meetings) if (inRing(m.grounds ?? m.yard.ring, e.x, e.z) || away(m.lines, e.x, e.z) < 4) for (const kind of m.kinds) { const n = this.nearest(m, kind); if (n) { this.hail(n[0], kind); return; } }
  }

  private letOut(m: Meeting) { const [x, z, yaw] = m.out; this.g.arrive(x, z, yaw); this.g.hud.say('A keeper shows you out. No questions asked.', 3.5); }
}

/** The two who work here and will talk. */
function staff(g: Game) {
  const t = () => g.stage.conditions, cold = () => { const m = t().time.getUTCMonth(); return t().snowCover > 0.25 || m === 11 || m < 2; };
  g.locals.add({
    id: 'zoo-keeper', name: 'Inez', job: 'zookeeper', x: 1354.2, z: -190.9, yaw: Math.PI, does: 'sweep', hours: [9, 18],
    folk: { skin: 0xc78a5f, hair: 0x2c1f18, top: 0x5f7350, low: 0x7d745f, accent: 0x5f7350, wear: WEAR.cap | WEAR.longHair },
    lines: [
      'The lions sleep twenty hours a day. Nobody calls them lazy to their face.',
      'It began in 1868 with a gift of swans from New York. The swans still think they run the place.',
      'There’s a window under the seal pool. Doors on both sides, then follow the cold.',
      () => (cold() ? 'Some of them spend the winter inside. The polar bear thinks this is spring.' : 'The gorilla knows when you wave. He just has standards.'),
      'If one roars, that’s the lion. If two roar, that’s still mostly the lion.',
    ],
  }, {
    id: 'zoo-farmer', name: 'Otto', job: 'farmhand', x: 1352.6, z: 266.2, yaw: 2.7, does: 'lean', hours: [8, 18],
    folk: { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0x4f6f9a, low: 0x55606a, accent: 0x9c3b2e, wear: WEAR.vest | WEAR.cap },
    lines: [
      'The gates are open, walk in. The goats will check your pockets.',
      () => (g.quests.has('ruth') ? 'She hadn’t lost since 1994. We don’t bring it up.' : 'Ruth? She hasn’t lost since 1994.'),
      'Want to milk her? Left, right, left, right. She keeps count.',
      'She practices at night. I hear the lamps.',
      'The pig has a plan for that mud. I stay out of it.',
      () => line(g),
      () => (cold() ? 'Cold morning. The cow is the warmest thing on this farm.' : 'Ponies aren’t small horses, they tell me. They are, though.'),
    ].map((q) => (h: Game) => ((h.store.data.counts['ruth:won'] ?? 0) >= LOSSES && !h.store.data.counts['ruth:hint'] && !h.quests.has('ruth') ? line(h) : typeof q === 'function' ? q() : q)),
  });
}

const plural = (n: string) => (n.endsWith('ch') ? `${n}es` : `${n}s`);
/** Distance from a point to the nearest of some lines. */
function away(lines: P2[][], x: number, z: number) {
  let b = Infinity;
  for (const l of lines) for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], ex = l[i][0] - ax, ez = l[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); b = Math.min(b, (x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2); }
  return Math.sqrt(b);
}
