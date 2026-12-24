import * as THREE from 'three';
import { ANKLE, type Pose } from '../../anim/solve';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { type Person, WEAR } from '../../render/people';
import type { Fauna } from '../animals';
import type { Draw } from '../animals/band';
import { FRAMES, LOOKS } from '../animals/kinds';
import { Critter } from '../animals/moves';
import type { Cast, Member } from './cast';
import { DX, SEAT, SPRINKLER } from './plan';
import { TIMES } from './sits';
import { buzz, crackle, FarOrgan, flap, Radio, Truck } from './sounds';
import { type Things, WHEELS } from './things';

const { sin, cos, PI, max, min, hypot, atan2 } = Math;
export interface Stage { g: Game; cast: Cast; things: Things; winter: boolean; dog: Dog; kid: Kid; /** Where a sparkler burns, or null. */ spark: { at: THREE.Vector3 | null } }
/** Something that happens, or nearly: so many seconds, and nobody says a word about it. */
export interface Small { id: string; long: number; tick(t: number, dt: number): void; stop(): void }

/** The dog of the block. It belongs to everybody. */
export class Dog {
  readonly c = new Critter(FRAMES.beagle, LOOKS.beagle, 1.05);
  here = false; private guest: { draw(d: Draw): void }; private home = { x: -1038.4 + DX, z: -2702.9, yaw: 2.3 }; private to: { x: number; z: number; v: number } | null = null; private v = 0;
  constructor(private g: Game) {
    this.c.put(this.home.x, g.world.surface(this.home.x, this.home.z).y, this.home.z, this.home.yaw); this.c.mood = 'sit';
    this.guest = { draw: (d) => { if (this.here) d.beast(this.c, 'beagle', this.c.y, 0.6); } }; this.fauna?.guests.push(this.guest);
  }
  private get fauna() { return (this.g as Game & { animals?: Fauna }).animals; }
  get there() { return !this.to; }
  run(x: number, z: number, v: number) { this.to = { x, z, v }; }
  sit(look: number | null = null) { this.to = null; this.c.mood = 'sit'; this.c.mind = look; }
  stand(look: number | null = null) { this.to = null; this.c.mood = 'stand'; this.c.mind = look; }
  shake() { this.c.body.shake = 1.1; }
  update(dt: number) {
    const c = this.c; if (!this.here || dt <= 0) return;
    if (this.to) { const { x, z, v } = this.to, dx = x - c.x, dz = z - c.z, d = hypot(dx, dz); if (d < 0.12 + this.v * 0.05) { this.to = null; } else { const off = c.turn(atan2(-dx, -dz), 6, dt), want = min(v, 0.7 + d * 2.4) * max(0.15, 1 - off / 1.4); this.v += max(-9 * dt, min(7 * dt, want - this.v)); c.mind = null; } } else this.v = max(0, this.v - 9 * dt);
    const s = this.v * dt; c.pace = this.v; c.put(c.x - sin(c.yaw) * s, this.g.world.surface(c.x, c.z).y, c.z - cos(c.yaw) * s); c.live(dt);
  }
  dispose() { const l = this.fauna?.guests, i = l?.indexOf(this.guest as never) ?? -1; if (i >= 0) l!.splice(i, 1); }
}

const KID = 0.66, AHEAD = new THREE.Vector3(1, 0, 0);
/** Eight years old: on a bike in July, on a sled in January, and on foot with a sparkler. */
export class Kid {
  readonly p: Person; private turn = 0; private m = new THREE.Matrix4(); private n = new THREE.Matrix4(); private q = new THREE.Matrix4(); private crank = 0;
  constructor(private g: Game, cast: Cast, private things: Things, private winter: boolean) {
    this.p = cast.people.add({ x: SEAT.x, y: 0, z: SEAT.z, scale: KID, hidden: true, keen: true, phase: 0.37, folk: { skin: 0x9a6038, hair: 0x1f1a19, top: winter ? 0x8a5a3c : 0xb08a4a, low: 0x4f6178, accent: 0x7a3f4a, wear: winter ? WEAR.coat | WEAR.beanie : WEAR.shorts } });
  }
  hide() { this.p.hidden = true; this.p.pose = null; this.p.over = null; this.p.mode = 'stand'; for (const k of ['bike', 'wheelF', 'wheelB', 'sled', 'rope', 'spark1'] as const) this.things.hide(k); }
  /** On the way at (x, z), looking along `yaw`, having come `s` metres. */
  ride(x: number, z: number, yaw: number, s: number, lean = 0) {
    const y = this.g.world.surface(x, z).y, p = this.p, T = this.things, a = yaw + PI / 2; p.hidden = false; p.x = x; p.y = y; p.z = z; p.yaw = yaw; p.motion = null;
    if (this.winter) { p.pose = this.sledding; T.put('sled', x, y, z, a); return; }
    this.turn = -s / WHEELS.r; this.crank = s / 1.15; p.pose = this.cycling;
    this.m.makeRotationY(a).setPosition(x, y, z); this.n.makeRotationX(lean); this.m.multiply(this.n); T.set('bike', this.m);
    for (const [k, u] of [['wheelF', WHEELS.front], ['wheelB', WHEELS.back]] as const) { this.q.makeRotationZ(this.turn).setPosition(u, WHEELS.r, 0); this.q.premultiply(this.m); T.set(k, this.q); }
  }
  /** The line from the sled to whoever pulls it. */
  tow(x: number, y: number, z: number) { const p = this.p, a = p.yaw + PI / 2, A = this.a.set(p.x + 0.5 * cos(a), p.y + 0.16, p.z - 0.5 * sin(a)), d = this.b.set(x, y, z).sub(A), l = d.length(); this.things.set('rope', this.m.compose(A, this.turned.setFromUnitVectors(AHEAD, d.divideScalar(l || 1)), this.long.set(l, 1, 1))); }
  private a = new THREE.Vector3(); private b = new THREE.Vector3(); private long = new THREE.Vector3(); private turned = new THREE.Quaternion();
  private cycling = (): Pose => {
    const k = 1 / KID, c = this.crank, foot = (s: number): [number, number, number] => [(-0.04 + 0.085 * cos(c + s)) * k, (0.23 - 0.085 * sin(c + s)) * k + ANKLE + 0.01, (s ? -0.075 : 0.075) * k];
    return { hip: [-0.2 * k, 0.64 * k + 0.09, 0], seat: true, lean: 0.36, look: -0.25 + 0.03 * sin(c), hands: [[0.155 * k, 0.785 * k, 0.2 * k], [0.155 * k, 0.785 * k, -0.2 * k]], bar: [[-0.45, 0, -1], [-0.45, 0, 1]], bend: [[-0.4, -0.5, 0.9], [-0.4, -0.5, -0.9]], grip: [0.85, 0.85], feet: [foot(0), foot(PI)], toe: [-0.15 + 0.2 * sin(c), -0.15 - 0.2 * sin(c)] };
  };
  private sledding = (t: number): Pose => { const k = 1 / KID, b = 0.02 * sin(t * 9); return { hip: [-0.16 * k, 0.16 * k + 0.1, 0], seat: true, lean: -0.12 + b, look: -0.05, hands: [[0.18 * k, 0.36 * k + b, 0.07 * k], [0.18 * k, 0.36 * k + b, -0.07 * k]], bend: [[-0.3, -1, 0.7], [-0.3, -1, -0.7]], grip: [0.9, 0.9], feet: [[0.34 * k, 0.2 * k + 0.03, 0.1 * k], [0.34 * k, 0.2 * k + 0.03, -0.1 * k]], toe: [0.5, 0.5] }; };
  /** On foot: with the arm up, so that the sparkler writes something. */
  foot(x: number, z: number, yaw: number, v: number, dt: number) { const p = this.p; if (p.hidden) { p.hidden = false; p.x = x; p.z = z; p.yaw = yaw; } const d = atan2(sin(yaw - p.yaw), cos(yaw - p.yaw)); p.pose = null; p.motion = null; p.yaw += max(-3 * dt, min(3 * dt, d)); p.x = x; p.z = z; p.y = this.g.world.surface(x, z).y; p.mode = v > 0.1 ? 'walk' : 'stand'; p.speed = v; }
}

/** What can happen while nothing happens. All of it is seen, or heard, from the lawn chair. */
export function smalls(S: Stage): Record<string, () => Small> {
  const { g, cast, things, dog, kid, winter, spark } = S, near = (x: number, z: number, r = 30) => audio.near(x, z, r), v = new THREE.Vector3();
  const once = (list: [number, () => void][]) => { let i = 0; const l = [...list].sort((a, b) => a[0] - b[0]); return (t: number) => { while (i < l.length && l[i][0] <= t) l[i++][1](); }; };
  const awake = () => cast.all.filter((q) => q.w !== 'asleep' && q.here && q.up < 0), look = (q: Member, x: number, y: number, z: number) => { q.p.look = { x, y, z }; }, rest = () => { for (const q of cast.all) q.p.look = null; };
  const Z = SPRINKLER.z - 0.15;
  return {
    /** The dog goes through the sprinkler, is surprised, and goes through it again. */
    dog: () => { const to = (x: number) => atan2(dog.c.x - x, dog.c.z - SPRINKLER.z), E = once([
      [0, () => dog.run(-1037.6 + DX, Z, 2.2)], [2.2, () => dog.run(-1047.4 + DX, Z, 4.8)], [3.7, () => { if (!winter) for (let i = 0; i < 3; i++) audio.hiss(2600, 0.8, 0.06 * near(SPRINKLER.x, Z), 0.12, i * 0.07); }], [5.4, () => { dog.stand(to(SPRINKLER.x)); dog.shake(); }], [5.5, () => { if (!winter) { g.fx.burst(dog.c.x, dog.c.y + 0.35, dog.c.z, 26, 1.7, { color: [0xdfe8f2, 0xb8c8da], size: 0.03, life: 0.6, up: 1.2, fall: 6, alpha: 0.7 }); audio.hiss(1900, 0.8, 0.10 * near(dog.c.x, dog.c.z), 0.7, 0, 0.1); } }],
      [6.2, () => { for (const q of [cast.of('cardsL'), cast.of('cardsR'), cast.of('cooks')]) look(q, dog.c.x, dog.c.y + 0.3, dog.c.z); }], [7.7, () => dog.run(-1038.3 + DX, Z, 5.2)], [8.6, () => { cast.of('cooks').h.laugh(); cast.of('cardsL').h.laugh(); if (!winter) audio.hiss(2600, 0.8, 0.06 * near(SPRINKLER.x, Z), 0.2); }], [10.6, () => { dog.shake(); dog.stand(to(SPRINKLER.x)); }], [11.4, () => { rest(); dog.sit(to(SPRINKLER.x)); }]]);
      return { id: 'dog', long: 12.5, tick: E, stop: () => { rest(); if (!dog.there) dog.sit(); } }; },
    /** A child goes by. In January the dog draws the sled. */
    bike: () => { const X0 = -1024 + DX, X1 = -1064 + DX, V = winter ? 2.9 : 3.3, z = (x: number) => -2705.55 + 0.22 * sin(x * 0.45), long = (X0 - X1) / V + 0.6; let last = 0, slid = 0;
      return { id: 'bike', long, tick: (t, dt) => {
        const x = X0 - V * t, e = 0.05, yaw = atan2(e * 2, -(z(x - e) - z(x + e))); if (x < X1) { kid.hide(); return; }
        kid.ride(x, z(x), yaw, V * t, 0.05 * sin(x * 0.45)); const n = Math.floor((V * t) / WHEELS.r / (PI / 3)); if (!winter && n !== last) { last = n; flap(near(x, z(x), 34)); }
        if (winter) { dog.c.pace = V; const a = x - 2.3; dog.c.mind = null; dog.c.mood = 'stand'; dog.c.put(a, g.world.surface(a, z(a)).y, z(a), PI / 2); dog.c.live(dt); kid.tow(a + 0.16, dog.c.y + 0.3, z(a)); if ((slid -= dt) < 0) { slid = 0.3; audio.hiss(900, 0.6, 0.07 * near(x, z(x)), 0.45, 0, 0.12); } }
        for (const q of awake()) { const d = q.p.x - x; if (d > -2.5 && d < 1.5) look(q, x, q.y + 0.9, z(x)); else if (q.p.look) q.p.look = null; }
      }, stop: () => { kid.hide(); rest(); if (winter) dog.sit(); } }; },
    /** Seven hundred metres away an organ asks something, and forty thousand people answer. */
    organ: () => { const O = new FarOrgan(), E = once([[1.2, () => { for (const q of awake()) if (q.p.phase > 0.5) look(q, q.p.x + 34, q.y + 5, q.p.z - 28); }], [3.4, () => { cast.of('tends').h.laugh(); rest(); }], [6.8, () => { cast.of('cooks').h.wave(); }]]); return { id: 'organ', long: 9.5, tick: (t) => { O.play(t); E(t); }, stop: rest }; },
    /** It comes closer. Everybody is quite sure of it. */
    truck: () => { const T = new Truck(), E = once([[1.6, () => look(cast.of('spins'), -1100, 9, -2704)], [2.4, () => { for (const q of awake()) if (q.p.phase < 0.6) look(q, -1100, q.y + 1.5, -2704.5); dog.stand(PI / 2); }], [4.2, () => { for (const q of awake()) look(q, -1100, q.y + 1.5, -2704.5); }], [10.2, () => { rest(); dog.sit(); }], [11, () => cast.of('cardsR').h.laugh()]]); return { id: 'truck', long: 12.5, tick: (t) => { if (t < 11.5) T.play(t, 11.5); E(t); }, stop: () => { rest(); dog.sit(); } }; },
    /** The eighth inning. */
    radio: () => { const R = new Radio(), q = cast.of('tends'), E = once([[4.8, () => { for (const o of [cast.of('cooks'), cast.of('fans'), cast.of('cardsR')]) look(o, q.p.x, q.y + 0.4, q.p.z); q.h.stop(true); }], [6.3, () => { q.h.stop(false); q.h.wave(); rest(); }], [7, () => { cast.of('cooks').h.wave(); cast.of('holds').h.laugh(); }]]); return { id: 'radio', long: 12, tick: (t, dt) => { R.play(t, dt, q.p.x, q.p.z + 0, 6.2); E(t); }, stop: () => { rest(); q.h.stop(false); } }; },
    /** Somebody wins at cards. */
    cards: () => { const a = cast.of('cardsL'), b = cast.of('cardsR'), E = once([[0.4, () => { a.h.stop(true); b.h.stop(true); look(a, b.p.x, b.y + 1.2, b.p.z); look(b, a.p.x, a.y + 1.2, a.p.z); }], [3.2, () => { a.h.stop(false); look(b, I.x, I.y, I.z); audio.hiss(1300, 0.9, 0.10 * near(I.x, I.z), 0.05, 0.5); }], [4.4, () => { b.h.laugh(); }], [5.0, () => { a.h.wave(); cast.of('cooks').h.laugh(); look(cast.of('cooks'), I.x, I.y, I.z); }], [7.2, () => { b.h.stop(false); rest(); }]]), I = { x: (a.p.x + b.p.x) / 2, y: a.y + 0.75, z: a.p.z }; return { id: 'cards', long: 8.5, tick: E, stop: () => { a.h.stop(false); b.h.stop(false); rest(); } }; },
    /** The baby stirs. Nobody on this side of the street breathes until it has thought it over. */
    baby: () => { const h = cast.of('holds'), all = [h, cast.of('fans'), cast.of('cooks'), cast.of('tends'), cast.of('cardsL'), cast.of('cardsR')], coo = (f: number, at = 0) => audio.tone(f, 0.05 * near(h.p.x, h.p.z), 0.32, 'triangle', at, 0.06, f * 1.25), E = once([[0.6, () => { coo(520); coo(470, 0.5); }], [1.1, () => { for (const q of all) { q.h.stop(true); if (q !== h) look(q, h.p.x, h.y + 0.9, h.p.z); } }], [3.4, () => coo(560)], [6.4, () => { rest(); for (const q of all) q.h.stop(false); }], [6.9, () => { cast.of('fans').h.laugh(); }]]); return { id: 'baby', long: 8.5, tick: (t) => { E(t); g.ambience.hush = max(0, min(0.85, (t - 1) * 2, (6.8 - t) * 1.5)); }, stop: () => { rest(); g.ambience.hush = 0; for (const q of all) q.h.stop(false); } }; },
    /** Something is written into the dark, and it stays for as long as one looks. */
    sparkler: () => { const m = new THREE.Matrix4(), T0 = 0.9; let due = 0; const path = (t: number) => { const u = t * 0.48; return [-1041.4 + DX + 2.3 * cos(u + 2.6), -2705.3 + 0.75 * sin(2 * (u + 2.6))]; };
      return { id: 'sparkler', long: 13, tick: (t, dt) => {
        if (dt <= 0) return; const [x, z] = path(t), [x1, z1] = path(t + 0.05), vx = (x1 - x) / 0.05, vz = (z1 - z) / 0.05; if (t > 12.6) { kid.hide(); return; }
        kid.foot(x, z, atan2(-vx, -vz), hypot(vx, vz), dt); kid.p.led = { hand: 0, at: () => [0.26 + 0.09 * cos(t * 5.2), 1.72 + 0.17 * sin(t * 5.2), 0.24 + 0.24 * cos(t * 2.6)], bar: [0.1, 0.9, 0.35] };
        if (cast.people.bone(kid.p, 'handR', m)) { things.set('spark1', m); if (t > T0 && t < 11.8) { v.set(0.24, -0.09, -0.03).applyMatrix4(m); spark.at = v; if ((due -= dt) < 0) { due = 0.035; crackle(near(v.x, v.z)); } } else spark.at = null; }
        for (const q of [cast.of('cardsL'), cast.of('cardsR'), cast.of('cooks')]) if (t > 2 && t < 4) look(q, x, q.y + 1.1, z); else q.p.look = null;
      }, stop: () => { spark.at = null; kid.p.led = null; kid.hide(); rest(); } }; },
    /** The same mosquito, from the west end of the block to the east end. */
    mosquito: () => { const row = [...cast.all].filter((q) => q.w !== 'asleep' && q.here).sort((a, b) => a.p.x - b.p.x), step = 0.82; let i = -1; const claps: [Member, number][] = [];
      return { id: 'mosquito', long: row.length * step + 2.2, tick: (t) => { const n = Math.floor((t - 0.4) / step); if (n > i && n < row.length) { i = n; const q = row[n]; q.h.swat(); claps.push([q, t + TIMES.clap]); buzz(near(q.p.x, q.p.z, 40), 560 + 90 * sin(n * 2)); } while (claps.length && claps[0][1] <= t) cast.clap(claps.shift()![0]); }, stop: () => {} }; },
  };

}
/** The first time these, in this order. After that any six, and never two in a row that are only heard. */
export const FIRST = ['bike', 'organ', 'dog', 'mosquito', 'truck', 'sparkler'], HEARD = new Set(['organ', 'truck', 'radio']);
export function choose(n: number, rnd: () => number): string[] {
  if (!n) return [...FIRST];
  const all = ['dog', 'bike', 'organ', 'truck', 'radio', 'cards', 'baby', 'sparkler', 'mosquito'].sort((a, b) => a.localeCompare(b)); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const seen = all.filter((k) => !HEARD.has(k)).slice(0, 4), heard = all.filter((k) => HEARD.has(k)).slice(0, 2); return [seen[0], heard[0], seen[1], seen[2], heard[1], seen[3]];
}
