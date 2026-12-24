import { HOLDS, popcorn, sitting } from '../../anim/company';
import { audio } from '../../core/audio';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { folk, People, WEAR, type Folk, type Person } from '../../render/people';
import { Batting } from '../baseball/batting';
import { Crew, type Post } from '../baseball/crew';
import { PARK } from '../baseball/radio';
import { screen } from '../baseball/screen';
import { BARE, type Venue } from '../baseball/venue';
import { CHAIRS, diamond, lineAt, lineSpot, type Field } from './plan';
import { ahead, back } from '../baseball/plate';
import { Yard } from './yard';

/** Batting practice and a home run derby on a field in a park: the same game as in the ballpark, with a radio on the bench instead of forty thousand seats. */
const { atan2, cos, hypot, max, min, PI, sin } = Math, D = PI / 180;
const cold = () => U.uSnow.value > 0.05 || U.uLeaf.value < 0.25;
const wear = (i: number): Folk => ({ skin: [0xc78a5f, 0x704327, 0xf3cfb3, 0x9a6038, 0xe3ad88, 0x4b2c1c, 0xc78a5f, 0x9a6038][i], hair: [0x2c1f18, 0x1f1a19, 0x4e3020, 0x1f1a19, 0xa5482a, 0x1f1a19, 0x1f1a19, 0x2c1f18][i], top: i % 2 ? 0x7d2f2a : 0xb9b2a3, low: 0x9ea3a4, accent: 0x7d2f2a, wear: WEAR.cap | (cold() ? WEAR.coat : 0) });

/** Neighbors who have brought their own chairs. */
class Neighbors {
  heat = 0; readonly loud = 0.22; readonly fans: Person[] = [];
  private up: { p: Person; wait: number; left: number; as: 'cheer' | 'clap'; y: number }[] = [];
  constructor(people: People, d: Field, y: (x: number, z: number) => number, at: (f: number, r: number) => [number, number]) {
    if (!d.lights) return;
    let a = 97; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647, [hx, hz] = at(6, 0);
    CHAIRS.forEach(([f, r], i) => { if (i === 3) return; const [x, z] = at(f, r), p = people.add({ x, y: y(x, z), z, yaw: atan2(x - hx, z - hz), mode: 'sit', seat: 0.42, scale: 0.94 + 0.1 * rnd(), phase: rnd(), folk: folk(rnd, { cold: cold() }) }); this.fans.push(p); this.up.push({ p, wait: 0, left: 0, as: 'clap', y: p.y }); this.rest(p, i); });
  }
  /** What each of them does while nothing happens: a book, crossed arms, popcorn, or nothing at all. */
  private rest(p: Person, i: number) { const m = i % 4 === 2 ? popcorn(0.42, p.phase) : sitting((['ease', 'folded', 'ease', 'book'] as const)[i % 4], 0.42, p.phase); p.motion = m; p.prop = HOLDS.get(m) ?? (i % 4 === 2 ? 'corn' : null); }
  groan(l: number) { if (this.fans.length) audio.play('aww', l * this.loud); }
  react(as: 'cheer' | 'clap', seconds: number, share = 1) { for (const u of this.up) if (Math.random() < share) { u.wait = 0.2 + Math.random() * 0.6; u.left = seconds * (0.6 + 0.6 * Math.random()); u.as = as; } if (as === 'clap' && this.fans.length) audio.play('cheer', 0.05 * share); }
  update(dt: number) { for (const u of this.up) { if (u.wait > 0) { u.wait -= dt; continue; } if (u.left <= 0) continue; const on = (u.left -= dt) > 0; u.p.mode = on ? u.as : 'sit'; if (on) { u.p.motion = null; u.p.prop = null; } else this.rest(u.p, this.fans.indexOf(u.p)); } }
}

export class Ground {
  readonly people = new People(18, 230, 55); readonly batting: Batting; readonly crew: Crew; private crowd: Neighbors; private net: ReturnType<typeof screen>;
  constructor(private g: Game, readonly p: Field) {
    const W = g.world, d = diamond(p, W), at = (f: number, r: number) => ahead(d, f, r), k = p.base / 27.43, far = lineAt(p, 0) * 0.80, wide = lineAt(p, 26 * D) * 0.78;
    const near = (f: number, r: number, i: number): Post => ({ f: f * k, r: r * k, speed: 5, notice: 0.3, near: true, folk: () => wear(i), scale: 0.97 + (i % 3) * 0.03 }), deep = (f: number, r: number, i: number): Post => ({ f, r, speed: 5.6, notice: 0.45, folk: () => wear(i), scale: 0.98 + (i % 3) * 0.03 });
    this.crew = new Crew(d, this.people, { mound: { f: p.mound, r: 0.02 }, pitcher: () => wear(0), posts: [near(27, 22, 1), near(40, 14, 2), near(41, -14, 3), near(27, -22, 4), deep(wide * cos(27 * D), -wide * sin(27 * D), 5), deep(far, 0, 6), deep(wide * cos(27 * D), wide * sin(27 * D), 7)] });
    this.crowd = new Neighbors(this.people, p, d.y, at); this.net = screen(d, p.mound - 2.1);
    const flat = (x: number, z: number) => W.surface(x, z).y + 0.03;
    const venue: Venue = {
      ...BARE, place: `field:${p.id}`, d, flat,
      // Over the heads of the neighbors, if there are some.
      title: (tall) => (tall ? { eye: [-5, -17.5, 2.9], at: [0.4, -1, 1.5], fov: 54 } : { eye: [-5.2, -16.6, 2.9], at: [10, 5.4, 1.2], fov: 48 }), base: p.base, mound: p.mound, speed: p.speed, wall: lineAt(p, 0), outline: () => Array.from({ length: 13 }, (_, i) => lineSpot(p, (-45 + 7.5 * i) * D)), modes: p.games.filter((q) => q !== 'sixteen') as Venue['modes'], ask: `At the plate, ${p.name}`,
      rules: (w) => new Yard(W, p, d, !!w), echo: [], radio: PARK, crowd: this.crowd, screen: (on) => { this.net.visible = on; },
      // Not beyond the pennants.
      short: (x, z) => { const [f, r] = back(d, x, z), l = hypot(f, r), a = max(-45 * D, min(45 * D, atan2(r, max(0.1, f)))), most = lineAt(p, a) - 0.4; return l <= most ? [x, z] : ahead(d, cos(a) * min(l, most), sin(a) * min(l, most)); },
    };
    this.batting = new Batting(g, venue, this.crew);
    this.people.root.name = 'ground'; this.people.root.userData = { ground: this }; this.people.root.visible = false; this.people.root.add(this.net); g.stage.scene.add(this.people.root);
  }
  /** The player is near, or not any more. */
  show(on: boolean) { this.people.root.visible = on; if (on) this.crew.reset(); }
  update(dt: number) {
    const b = this.batting; b.offer(); this.crew.pitcher.keen = b.on;
    if (!b.on) this.crew.update(dt, null);
    this.crowd.update(dt); this.people.update(this.g.stage.camera.position);
  }
}
