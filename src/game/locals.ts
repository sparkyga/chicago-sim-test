import * as THREE from 'three';
import { chicagoHour } from '../core/clock';
import type { Post } from '../world/collision';
import { People, type Folk, type Mode, type Person } from '../render/people';
import { paint } from './art';
import type { Game } from './game';
import { Manners, type Answer, type Sky, type You } from './manners';
import { stand, tradeOf, type Trade, type TradeName } from './trades';

/** Someone who lives or works here and will talk. Locals wear plain one-colour clothes and carry a small
 *  speech mark, so nobody mistakes one for a player's avatar. There are few of them, and they wait to be asked. */
export interface Local {
  id: string;
  /** First name, and what they do in a word or two: 'Rosa', 'usher'. */
  name: string; job: string;
  x: number; z: number;
  /** Height of the floor they stand on. Left out, they stand on the ground. */
  y?: number;
  /** Direction they face when nobody is talking to them. 0 is north, positive turns left. */
  yaw: number;
  mode?: Mode;
  /** For `sit`: height of the seat above the floor. */
  seat?: number;
  /** What they do all day, and what they hold meanwhile: a name from game/trades.ts such as 'coffee', 'sweep' or 'read', or a trade of their own. They put it down to talk. */
  does?: TradeName | Trade;
  /** Or a pose, in place of the mode, or one for the time in seconds. See anim/solve.ts and anim/modes.ts. */
  pose?: Person['pose'];
  /** Somebody else moves them. Runs every frame while they are around and has the last word about place, direction, mode, pose and clothes; `doing` says whether they speak
   *  with the player or wave back. Keep `x` and `z` of the local where the figure is. There is no post in their place then: whoever moves them keeps the player from walking through. */
  led?: (q: Person, dt: number, doing: 'talk' | 'wave' | null) => void;
  folk: Folk;
  scale?: number;
  /** What they say, one line per visit, then again from the second. A function can react to the moment. */
  lines: (string | ((g: Game) => string))[];
  /** Chicago hours they are around, such as [7, 21]. Left out, always. */
  hours?: [number, number];
  /** Another condition for being around. */
  when?: () => boolean;
  /** Runs after they have spoken: a menu, a favour, a waypoint. */
  then?: (g: Game) => void;
}

/** XP for the first talk, for each new line after that, and for the first wave. */
const MEET = 20, MORE = 5, WAVE = 5;
const NEAR = 80, TALK = 2.4, MARK = 15;
/** What somebody close by does when the player makes a gesture. Two to choose from, so that not everybody is the same. */
const REPLY: Record<string, readonly [Answer, Answer]> = {
  wave: ['wave', 'wave'], bow: ['heart', 'nod'], clap: ['heart', 'nod'], cheer: ['fist', 'clap'], shrug: ['shrug', 'no'], facepalm: ['nod', 'shrug'], flex: ['clap', 'nod'], fly: ['fist', 'clap'], point: ['there', 'there'],
  dance: ['bob', 'bob'], guitar: ['bob', 'fist'], robot: ['puzzled', 'stare'], goat: ['puzzled', 'stare'], sit: ['stare', 'nod'], lie: ['stare', 'shrug'], pushups: ['nod', 'stare'], jacks: ['stare', 'nod'], stretch: ['stare', 'nod'], selfie: ['wave', 'wave'],
};
/** Seconds until the same person answers again. Waving back is free. */
const AGAIN = 25;

export class Locals {
  readonly list: Local[] = [];
  private people = new People(24, 90, 30);
  private shown = new Map<Local, Person>();
  private ways = new Map<Local, { M: Manners; T: Trade | null; quiet: number; out: [number, number]; push: number }>();
  private marks: THREE.Sprite[] = [];
  private busy: { l: Local; t: number; wave: boolean } | null = null;
  private lent = new Set<Local>();
  private sky: Sky = null;
  private hour = 12;
  private clock = 0;

  constructor(private g: Game) {
    const map = paint(96, 72, (c, w, h) => {
      c.fillStyle = '#f7f5ee'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 24, 14); c.fill();
      c.beginPath(); c.moveTo(w / 2 - 9, h - 21); c.lineTo(w / 2 + 9, h - 21); c.lineTo(w / 2, h - 7); c.fill();
      c.fillStyle = '#17252f'; for (const i of [-1, 0, 1]) { c.beginPath(); c.arc(w / 2 + i * 19, h / 2 - 8, 6, 0, 7); c.fill(); }
    });
    map.colorSpace = THREE.SRGBColorSpace;
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
      s.scale.set(0.25, 0.1875, 1); s.visible = false;
      this.marks.push(s);
    }
    g.stage.scene.add(this.people.root, ...this.marks);
    g.each.push((dt) => this.update(dt));
    g.onEmote.push((id) => this.gesture(id));
  }

  add(...l: Local[]) { this.list.push(...l); }

  /** Lines heard from someone. 0 means not met yet. */
  heard(l: Local) { return this.g.store.data.counts[`met:${l.id}`] ?? 0; }
  get met() { return this.list.filter((l) => this.heard(l)).length; }
  /** The figure of someone who is around right now, for things they hold. */
  figure(l: Local): Person | undefined { return this.shown.get(l); }
  /** Somebody who does not talk, drawn along with the locals: no mark, not in the journal. Whoever adds them moves them, and takes them away with `dismiss`. */
  extra(p: Partial<Person> & { x: number; y: number; z: number }) { return this.people.add(p); }
  /** Put something into the frame of a bone (`B` in anim/rig.ts) of one of those, for what they wear. False while they are too far away to have bones. */
  wear(q: Person, bone: number, o: THREE.Object3D) { return this.people.onBone(q, bone, o); }
  dismiss(q: Person) { this.people.remove(q); }

  private around(l: Local) {
    const h = l.hours;
    return (!h || (h[0] < h[1] ? this.hour >= h[0] && this.hour < h[1] : this.hour >= h[0] || this.hour < h[1])) && (!l.when || l.when());
  }

  /** Let somebody else move this one for a while, for a game: no mark, no talk, nobody bumps into the place where they stood, and their hands are empty. Gives the figure, or null when they are not around.
   *  `back` puts an end to it: they stand where they belong again. */
  lend(l: Local): Person | null {
    const q = this.shown.get(l);
    if (!q) return null;
    this.lent.add(l); this.body(l, null); this.strip(l, q);
    if (this.busy?.l === l) this.busy = null;
    return q;
  }
  back(l: Local) { if (!this.lent.delete(l)) return; const q = this.shown.get(l); if (q) { q.x = l.x; q.z = l.z; this.begin(l, q); this.clock = 0; } }
  /** Seconds into the loop of what they do, or -1 while they do something else or are far away. */
  clockOf(l: Local) { const q = this.shown.get(l), w = this.ways.get(l); return q && w?.M.at ? this.people.clock(q) : -1; }
  /** Put something into the frame of a bone of theirs. False while they are too far away for that. */
  onBone(l: Local, bone: number, o: THREE.Object3D) { const q = this.shown.get(l); return !!q && this.people.onBone(q, bone, o); }

  /** Nobody walks or parks through them. */
  private bodies = new Map<Local, Post>();
  /** Where the player's face is. */
  private eye: You = { x: 0, y: 0, z: 0, d: 99 };
  /** Where somebody's palm is right now: 0 is the right one. */
  hand(l: Local, i: 0 | 1, out: THREE.Vector3) { const q = this.shown.get(l); return q ? this.people.hand(q, i, out) : null; }
  private body(l: Local, y: number | null, x = l.x, z = l.z) {
    const W = this.g.world.collision, was = this.bodies.get(l), all = (p: Post) => ({ prisms: [], segs: [], posts: [p] });
    if (y === null) { if (was) { W.remove(all(was)); this.bodies.delete(l); } return; }
    if (was && Math.abs(was.x - x) + Math.abs(was.z - z) < 0.02) { was.y0 = y - 0.1; was.y1 = y + 1.7; return; }
    if (was) W.remove(all(was));
    const p: Post = { x, z, r: 0.24, y0: y - 0.1, y1: y + 1.7, soft: false }; // nobody squeezes through a person, they step aside
    this.bodies.set(l, p); W.add(all(p));
  }
  /** They take up what they do. */
  private begin(l: Local, q: Person) {
    const T = l.does ? (typeof l.does === 'string' ? tradeOf(l.does) : l.does) : null, sits = l.mode === 'sit';
    q.holds = T?.holds?.();
    this.ways.set(l, { M: new Manners(q, T ? { work: T.work, whole: T.whole, still: T.still, free: T.free ?? 'both', sits } : { work: null, free: 'both', sits, mode: l.mode, pose: l.pose }), T, quiet: 0, out: [0, 0], push: 0 });
  }
  /** Nothing in the hands any more, and nothing to do. */
  private strip(l: Local, q: Person) { this.ways.get(l)?.M.let(); this.ways.delete(l); for (const o of q.holds ?? []) o?.removeFromParent(); q.holds = undefined; }

  private update(dt: number) {
    const { g, busy } = this, P = g.player, W = g.world;
    if ((this.clock -= dt) <= 0) {
      this.clock = 1;
      this.hour = chicagoHour(g.stage.conditions.time);
      const c = g.stage.conditions, m = c.time.getUTCMonth();
      this.sky = c.rain > 0.1 || c.snow > 0.15 ? 'rain' : c.snowCover > 0.25 || m === 11 || m < 2 ? 'cold' : null;
      for (const l of this.list) {
        if (this.lent.has(l)) continue;
        const on = Math.hypot(l.x - P.x, l.z - P.z) < NEAR && W.isReady(l.x, l.z, 4) && this.around(l), q = this.shown.get(l);
        if (on) {
          const y = W.floor(l.x, l.z, l.y === undefined ? W.surface(l.x, l.z).y + 0.25 : l.y + 0.6).y; // on paving, but not on top of the bench they sit on
          if (q) { q.y = y; const w = this.ways.get(l); if (w) w.M.sky = l.y === undefined && W.ceiling(l.x, l.z, y + 1.8) > y + 25 ? this.sky : null; } // the floor of a hand-built place can come a moment after them
          else { const p = this.people.add({ x: l.x, y, z: l.z, yaw: l.yaw, mode: l.mode ?? 'stand', seat: l.seat, pose: l.pose, scale: l.scale ?? 1, folk: l.folk }); this.shown.set(l, p); if (!l.led) this.begin(l, p); }
          if (!l.led) this.body(l, y, q?.x, q?.z);
        } else if (q && busy?.l !== l) { this.strip(l, q); this.people.remove(q); this.shown.delete(l); this.body(l, null); }
      }
    }
    if (busy && (busy.t -= dt) <= 0) this.busy = null;
    const near: [number, Local, Person][] = [], eye = this.eye;
    eye.x = P.x; eye.y = P.y + 1.55; eye.z = P.z;
    for (const [l, q] of this.shown) {
      if (this.lent.has(l)) continue;
      const d = (eye.d = Math.hypot(q.x - P.x, q.z - P.z)), close = d < 4.5 && Math.abs(P.y - q.y) < 2.5, talking = this.busy?.l === l, w = this.ways.get(l);
      if (d < MARK && Math.abs(P.y - q.y) < 6) near.push([d, l, q]);
      if (l.led) l.led(q, dt, talking ? (this.busy!.wave ? 'wave' : 'talk') : null); else if (w && d < 60) {
        w.M.update(dt, eye, l.yaw, talking && g.asks); w.quiet -= dt;
        if (l.mode !== 'sit' && !w.T?.whole) this.aside(l, q, w, dt, d);
      }
      if (close && d < TALK && g.garage.walking && !g.act && (!talking || this.busy!.wave)) g.prompts.offer({ label: `Talk to ${l.name}, ${l.job}`, dist: d + 0.4, act: () => this.talk(l) });
    }
    near.sort((a, b) => a[0] - b[0]);
    this.marks.forEach((s, i) => {
      const n = near[i];
      s.visible = !!n && !document.body.classList.contains('bare') && !g.act?.game && g.act?.music !== 'none'; // nobody talks to them in the middle of a game or a show
      if (!n) return;
      const [d, l, q] = n;
      s.position.set(q.x, q.y + (l.mode === 'sit' ? 1.4 : 1.94) * q.scale, q.z);
      (s.material as THREE.SpriteMaterial).opacity = Math.min(1, (MARK - d) / 4, 0.25 + d / 4) * (this.heard(l) ? 0.4 : 0.92);
    });
    this.people.update(g.stage.camera.position);
    for (const [l, { M, T }] of this.ways) { const q = this.shown.get(l)!; if (T?.pole) stand(q); if (T?.live && Math.abs(q.x - P.x) + Math.abs(q.z - P.z) < 40) T.live(g, q, this.people, M.at ? this.people.clock(q) : -1, dt); }
  }
  /** Whoever is being walked into takes a step to the side, and comes back afterwards. */
  private aside(l: Local, q: Person, w: { M: Manners; out: [number, number]; push: number }, dt: number, d: number) {
    const { player: P, world: W } = this.g, o = w.out, on = d < 0.75 && this.g.garage.walking && Math.hypot(...this.g.input.move()) > 0.3;
    w.push = on ? w.push + dt : Math.max(0, w.push - dt);
    if (w.push > 0.35 && !o[0] && !o[1]) { // away from the line the player walks along, wherever there is room
      const a = P.yaw, dx = -Math.sin(a), dz = -Math.cos(a), side = (q.x - P.x) * dz - (q.z - P.z) * dx > 0 ? 1 : -1;
      for (const k of [side, -side]) { const x = l.x + dz * k * 0.62, z = l.z - dx * k * 0.62, f = W.floor(x, z, q.y + 0.4); if (Math.abs(f.y - q.y) < 0.12 && f.kind !== 'water' && !W.collision.blocked(x, z, q.y + 0.3, q.y + 1.7)) { o[0] = x - l.x; o[1] = z - l.z; w.push = 0; break; } }
      w.push = Math.min(w.push, 0);
    } else if ((o[0] || o[1]) && d > 2.2 && Math.hypot(l.x - P.x, l.z - P.z) > 1.6) o[0] = o[1] = 0;
    const tx = l.x + o[0] - q.x, tz = l.z + o[1] - q.z, far = Math.hypot(tx, tz);
    if (far > 0.004) { const s = Math.min(far, (o[0] || o[1] ? 1.5 : 0.7) * dt); q.x += (tx / far) * s; q.z += (tz / far) * s; this.body(l, q.y, q.x, q.z); }
  }

  private talk(l: Local) {
    const { g } = this, n = this.heard(l), k = l.lines.length, i = n < k ? n : k > 1 ? 1 + ((n - 1) % (k - 1)) : 0, s = l.lines[i], line = typeof s === 'function' ? s(g) : s; this.ways.get(l)?.M.speak(line);
    // Whoever has read it need not wait until the hands are done.
    this.busy = { l, t: 3.5, wave: !n && !!l.led };
    g.hud.line(l.name, line, 5.5);
    g.store.data.counts[`met:${l.id}`] = n + 1;
    g.store.touch();
    if (!n) g.progress.gain(MEET, `Met ${l.name}, ${l.job}`); else if (n < k) g.progress.gain(MORE, `Talked to ${l.name}`);
    if (!n && this.met >= 10) g.quests.complete('talk');
    l.then?.(g);
  }

  /** The player makes a gesture. Whoever is nearest and looks that way answers, small and not every time. */
  private gesture(id: string) {
    const { g } = this, P = g.player, two = REPLY[id];
    let best: [number, Local] | null = null;
    for (const [l, q] of this.shown) { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < 10 && Math.abs(q.y - P.y) < 3 && !this.lent.has(l) && (!best || d < best[0])) best = [d, l]; }
    if (!best || !two) return;
    const [d, l] = best, w = this.ways.get(l), k = `hi:${l.id}`;
    if (id !== 'wave') {
      if (!w || w.quiet > 0 || d > 8) return;
      const a = two[Math.random() < 0.5 ? 0 : 1], f = 30; // where the player points
      if (w.M.answer(a, a === 'there' ? { x: P.x - Math.sin(P.yaw) * f, y: P.y + 1.55 + Math.tan(P.pitch + 0.17) * f, z: P.z - Math.cos(P.yaw) * f, d: f } : null)) w.quiet = AGAIN;
      return;
    }
    if (!w?.M.speaking) this.busy = { l, t: 2.4, wave: true };
    w?.M.answer('wave');
    if (g.store.data.counts[k]) return;
    g.store.data.counts[k] = 1;
    g.store.touch();
    g.progress.gain(WAVE, `${l.name} waved back`);
  }
}
