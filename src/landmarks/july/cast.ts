import * as THREE from 'three';
import type { Bone } from '../../anim/rig';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { type Folk, People, type Person, WEAR } from '../../render/people';
import { beside, COOLER, GRILL, MIDDLE, SEAT, space } from './plan';
import { BIG, habit, type Habit, HIGH, type Sits } from './sits';
import type { Item, Things } from './things';

const { cos, sin, hypot, atan2, max, min, PI } = Math;
/** What somebody holds or wears, and on which bone. */
type Gear = [item: Item, bone: Bone];
interface Role { w: Sits; at: [x: number, z: number, a: number]; scale?: number; folk: Folk; coat: number; july?: Gear[]; january?: Gear[]; /** The folding chair under them. */ chair?: Item }

const I = space('ironing'), K = space('stroller'), P = space('plank'), put = (s: { x: number; z: number; a: number }, u: number, v: number, a = 0): [number, number, number] => [...beside(s, u, v), s.a + a];
const f = (skin: number, hair: number, top: number, low: number, accent: number, wear = 0): Folk => ({ skin, hair, top, low, accent, wear });
/** From the west end of the block to the east end, Eddie last. Plain, faded clothes; no two alike. */
const ROLES: readonly Role[] = [
  { w: 'eatsL', at: put(P, 0, -0.42), folk: f(0xc78a5f, 0x2c1f18, 0x8a9a86, 0x55606a, 0x7d4a7a, WEAR.shorts), coat: 0x5b4a3e, july: [['forkL', 'handR'], ['plateL', 'hips']], january: [['mugK', 'handR']] },
  { w: 'eatsR', at: put(P, 0, 0.42), folk: f(0x9a6038, 0x1f1a19, 0xb59a62, 0x3b4650, 0xb0563f, WEAR.longHair | WEAR.skirt), coat: 0x6f4a55, july: [['forkR', 'handR'], ['plateR', 'hips']], january: [['mugC', 'handR']] },
  { w: 'straddles', at: put(space('kitchen'), 0, 0), folk: f(0xe3ad88, 0xa9a7a3, 0x6f7f95, 0x6b5b4b, 0x55606a), coat: 0x3f4a55 },
  { w: 'asleep', at: put(space('recliner'), 0, 0), folk: f(0xf0c4a4, 0x7a5232, 0xb7b0a0, 0x7f8a72, 0x7d8b92, WEAR.shorts | WEAR.barefoot), coat: 0x54645a, july: [['hat', 'head']] },
  { w: 'spins', at: put(space('piano'), 0, 0), scale: 0.78, folk: f(0x704327, 0x1f1a19, 0x8fa9b5, 0x4b5a70, 0x4b6f63, WEAR.shorts), coat: 0x8a4a3a },
  { w: 'cardsR', at: put(I, 1.0, 0, PI), folk: f(0x704327, 0xa9a7a3, 0x9c8f74, 0x4a4f56, 0x8a4a3a, WEAR.cap), coat: 0x4a4f42, july: [['fanR', 'handL']], january: [['fanR', 'handL']], chair: 'chairB' },
  { w: 'cardsL', at: put(I, -1.0, 0), scale: 0.95, folk: f(0xe3ad88, 0xa5806a, 0x7e8fa6, 0xa39474, 0xb0563f, WEAR.longHair), coat: 0x7b4a4f, july: [['fanL', 'handL']], january: [['fanL', 'handL']], chair: 'chairA' },
  { w: 'cooks', at: put(GRILL, 0.58, 0, PI), folk: f(0x4b2c1c, 0x1f1a19, 0x5d7f74, 0x3b424a, 0xcfc6b0, WEAR.apron | WEAR.shorts), coat: 0x4c5a6a, july: [['tongs', 'handR']], january: [['tongs', 'handR']] },
  { w: 'holds', at: put(K, 0.05, 0.85, -0.12), scale: BIG, folk: f(0xc78a5f, 0x2c1f18, 0x7d6a58, 0x4a5560, 0x55606a, WEAR.shorts), coat: 0x7d6a58, july: [['baby', 'chest']], january: [['baby', 'chest']], chair: 'chairC' },
  { w: 'fans', at: put(K, -0.05, -0.8, 0.15), scale: 0.97, folk: f(0xc78a5f, 0x3a271c, 0xa87f86, 0x5a6472, 0x7d4a7a, WEAR.longHair | WEAR.skirt), coat: 0x50607a, july: [['paddle', 'handR']], january: [['mugB', 'handR']], chair: 'chairD' },
  { w: 'tends', at: put(space('bar'), 0, 0), folk: f(0xf0c4a4, 0xa5482a, 0x59677a, 0x7a6a55, 0x8c98a4), coat: 0x39424c, july: [['canB', 'handR']] },
  { w: 'eddie', at: [COOLER.x, COOLER.z, COOLER.a], folk: f(0xe3ad88, 0x6b5a4c, 0x8c8a5e, 0x6a6f73, 0x7b2f35, WEAR.shorts | WEAR.cap), coat: 0x6a4a35, july: [['canE', 'handR'], ['bootR', 'footR'], ['bootL', 'footL']], january: [['mugE', 'handR'], ['bootR', 'footR'], ['bootL', 'footL']] },
];
const PLATE: Partial<Record<Item, 1>> = { plateL: 1, plateR: 1 };

export interface Member { w: Sits; p: Person; h: Habit; /** Metres from the middle of the ring. */ d: number; role: Role; y: number; /** They are there: the ring has passed them. */ here: boolean; /** Seconds since they got up to go, or -1. */ up: number; folded: number }

/** The twelve. They are there as the ring has passed them, and gone as it comes back. */
export class Cast {
  readonly people = new People(14, 120, 90);
  readonly all: Member[];
  readonly eddie: Member;
  private winter: boolean;
  private m = new THREE.Matrix4(); private n = new THREE.Matrix4(); private v = new THREE.Vector3(); private t = 0;
  constructor(private g: Game, private things: Things, winter: boolean) {
    this.winter = winter;
    const lite = !!g.hud.touch;
    this.all = ROLES.map((role, i) => {
      const [x, z, a] = role.at, y = g.world.surface(x, z).y, h = habit(role.w), d = hypot(x - MIDDLE.x, z - MIDDLE.z);
      const wear = winter ? (role.folk.wear & ~(WEAR.shorts | WEAR.skirt | WEAR.barefoot | WEAR.cap)) | WEAR.coat | (i % 4 === 2 ? 0 : WEAR.beanie) | (role.w === 'eddie' ? WEAR.shorts : 0) : role.folk.wear;
      const p = this.people.add({ x, y, z, yaw: a - PI / 2, mode: role.w === 'cooks' ? 'stand' : 'sit', seat: HIGH[role.w], scale: role.scale ?? 1, folk: { ...role.folk, top: winter ? role.coat : role.folk.top, wear }, phase: (i * 0.381 + 0.13) % 1, motion: h, hidden: true, keen: !lite || d < 20, simple: d > (lite ? 9 : 17) }); // nobody gets closer to them than the chair
      return { w: role.w, p, h, d, role, y, here: false, up: -1, folded: 0 };
    });
    this.eddie = this.all[this.all.length - 1];
    this.people.root.name = 'july-people'; g.stage.scene.add(this.people.root);
  }
  of(w: Sits) { return this.all.find((q) => q.w === w)!; }
  /** The ring is `r` wide now, and what lies inside of it is there. */
  ring(r: number, came?: (q: Member) => void) {
    for (const q of this.all) { const d = q.up > 0 ? hypot(q.p.x - MIDDLE.x, q.p.z - MIDDLE.z) : q.d, on = d < r - 0.25; if (on === q.here) continue; q.here = on; q.p.hidden = !on; if (on) came?.(q); else this.strip(q); }
  }
  private gear(q: Member) { return (this.winter ? q.role.january : q.role.july) ?? []; }
  private strip(q: Member) { for (const [k] of this.gear(q)) this.things.hide(k); if (q.role.chair) this.things.hide(q.role.chair); }

  /** Time to go. Everybody in their own time; whoever sat on a folding chair takes it along. */
  leave(q: Member) { if (q.up < 0 && q.here) q.up = 0; }
  /** Out from between things, over the curb, and home. */
  private go(q: Member, dt: number) {
    const p = q.p, was = q.up, north = q.role.at[1] < -2704.6; q.up += dt;
    if (was === 0) { p.motion = null; p.mode = 'stand'; p.look = null; for (const [k] of this.gear(q)) if (k !== 'baby' && !k.startsWith('boot') && k !== 'hat') this.things.hide(k); }
    if (q.up < 1.1) return;
    // First a step out into the street or along it, then between the cars to the houses.
    const [x0, z0, a] = q.role.at, sx = x0 + cos(a) * 0.9 * (q.w === 'cooks' ? -1 : 1), sz = z0 - sin(a) * 0.9 * (q.w === 'cooks' ? -1 : 1), way = q.up < 2 ? [sx, sz] : [x0 + (q.w === 'cardsL' || q.w === 'eatsR' || q.w === 'holds' ? -2.1 : 2.1), z0 + (north ? -9 : 9)];
    const to = atan2(p.x - way[0], p.z - way[1]), d = atan2(sin(to - p.yaw), cos(to - p.yaw)), k = min(1, (q.up - 1.1) / 0.7), turn = max(-2.4 * dt, min(2.4 * dt, d));
    p.yaw += turn; const v = 0.95 * k * max(0.25, 1 - Math.abs(d) / 1.8) * p.scale; p.mode = 'walk'; p.speed = v; p.x -= sin(p.yaw) * v * dt; p.z -= cos(p.yaw) * v * dt; p.y = this.g.world.surface(p.x, p.z).y;
  }

  update(dt: number) {
    this.t += dt;
    for (const q of this.all) if (q.up >= 0 && q.here) this.go(q, dt);
    const spin = this.of('spins'); if (spin.here && spin.up < 0) spin.p.yaw = spin.role.at[2] - PI / 2 + 0.75 * sin(this.t * 0.55) + 0.2 * sin(this.t * 1.31); // the stool turns with whoever sits on it
    if (dt > 0) this.people.update(this.g.stage.camera.position);
    const T = this.things, m = this.m, n = this.n;
    for (const q of this.all) {
      if (!q.here) continue;
      if (q.up < 0 || q.up < 0.05) for (const [k, b] of this.gear(q)) {
        if (PLATE[k]) { this.lap(q, k); continue; }
        if (this.people.bone(q.p, b, m)) T.set(k, m); else T.hide(k);
      } else for (const [k, b] of this.gear(q)) if (k === 'baby' || k === 'hat' || k.startsWith('boot')) { if (this.people.bone(q.p, b, m)) T.set(k, m); }
      const c = q.role.chair; if (!c) continue;
      const [x, z, a] = q.role.at;
      if (q.up < 0.9) { T.put(c, x, q.y, z, a); continue; }
      // Folded flat it hangs from the right hand, along the way they go.
      q.folded = min(1, q.folded + dt / 0.7); const e = q.folded * q.folded * (3 - 2 * q.folded), h = this.people.hand(q.p, 0, this.v), Y = max(q.p.y + 0.02, h.y - 0.87 * 1), A = q.p.yaw + PI / 2 + PI / 2;
      m.makeRotationY(a + atan2(sin(A - a), cos(A - a)) * e); n.makeScale(1 - 0.74 * e, 1, 1); m.multiply(n); m.setPosition(x + (h.x + cos(A) * 0.06 - x) * e, q.y + (Y - q.y) * e, z + (h.z - sin(A) * 0.06 - z) * e); T.set(c, m);
    }
  }
  /** On the knees, which hold still. */
  private lap(q: Member, k: Item) { const [x, z, a] = q.role.at, s = q.p.scale; const u = 0.27 * s; this.things.put(k, x + cos(a) * u, q.y + (HIGH[q.w] + 0.165) * s, z - sin(a) * u, a + 0.4); }

  /** Everybody looks at whoever sits in the lawn chair, or goes on with what they were at. */
  stare(on: boolean, who: readonly Member[] = this.all) { for (const q of who) { if (q.w === 'asleep') continue; q.p.look = on ? { x: SEAT.x, y: q.y + 1.15, z: SEAT.z } : null; } }
  clap(q: Member) { const v = audio.near(q.p.x, q.p.z, 45); audio.hiss(1700 + 400 * q.p.phase, 1.1, 0.16 * v, 0.045, 0, 0.001); }
  dispose() { for (const q of this.all) this.strip(q); this.people.root.removeFromParent(); this.people.dispose(); }
}
