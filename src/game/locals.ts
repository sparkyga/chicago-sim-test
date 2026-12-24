import * as THREE from 'three';
import { chicagoHour } from '../core/clock';
import type { Post } from '../world/collision';
import { People, type Folk, type Mode, type Person } from '../render/people';
import { paint } from './art';
import type { Game } from './game';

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
  /** What they do while nobody talks to them, in place of the mode: a pose, or one for the time in seconds. See anim/solve.ts and anim/modes.ts. */
  pose?: Person['pose'];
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
  /** Somebody else moves them. Runs every frame while they are around and has the last word about place, direction, mode, pose and clothes; `doing` says whether they speak
   *  with the player or wave back. Keep `x` and `z` of the local where the figure is. There is no post in their place then: whoever moves them keeps the player from walking through. */
  led?: (q: Person, dt: number, doing: 'talk' | 'wave' | null) => void;
}

/** XP for the first talk, for each new line after that, and for the first wave. */
const MEET = 20, MORE = 5, WAVE = 5;
const NEAR = 80, TALK = 2.4, MARK = 15;

export class Locals {
  readonly list: Local[] = [];
  private people = new People(24, 90, 30);
  private shown = new Map<Local, Person>();
  private marks: THREE.Sprite[] = [];
  private busy: { l: Local; t: number; wave: boolean } | null = null;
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
    g.onEmote.push((id) => { if (id === 'wave') this.waved(); });
  }

  add(...l: Local[]) { this.list.push(...l); }

  /** Lines heard from someone. 0 means not met yet. */
  heard(l: Local) { return this.g.store.data.counts[`met:${l.id}`] ?? 0; }
  get met() { return this.list.filter((l) => this.heard(l)).length; }
  /** The figure of someone who is around right now, for things they hold. */
  figure(l: Local): Person | undefined { return this.shown.get(l); }
  /** Somebody who does not talk, drawn along with the locals: no mark, not in the journal. Whoever adds them moves them, and takes them away with `dismiss`. */
  extra(p: Partial<Person> & { x: number; y: number; z: number }) { return this.people.add(p); }
  dismiss(q: Person) { this.people.remove(q); }

  private around(l: Local) {
    const h = l.hours;
    return (!h || (h[0] < h[1] ? this.hour >= h[0] && this.hour < h[1] : this.hour >= h[0] || this.hour < h[1])) && (!l.when || l.when());
  }

  /** Nobody walks or parks through them. */
  private bodies = new Map<Local, Post>();
  /** Where the player's face is. */
  private eye = { x: 0, y: 0, z: 0 };
  private lent = new Set<Local>();
  /** Let somebody else move this one for a while, for a game: no mark, no talk, nobody bumps into the place where they stood. Gives the figure, or null when they are not around.
   *  `back` puts an end to it: they stand where they belong again. */
  lend(l: Local): Person | null { const q = this.shown.get(l); if (!q) return null; this.lent.add(l); this.body(l, null); if (this.busy?.l === l) this.busy = null; q.look = null; q.pose = null; return q; }
  back(l: Local) { if (!this.lent.delete(l)) return; const q = this.shown.get(l); if (q) { q.x = l.x; q.z = l.z; this.clock = 0; } }
  /** Where somebody's palm is right now: 0 is the right one. */
  hand(l: Local, i: 0 | 1, out: THREE.Vector3) { const q = this.shown.get(l); return q ? this.people.hand(q, i, out) : null; }
  private body(l: Local, y: number | null) {
    const W = this.g.world.collision, was = this.bodies.get(l), all = (p: Post) => ({ prisms: [], segs: [], posts: [p] });
    if (y === null) { if (was) { W.remove(all(was)); this.bodies.delete(l); } return; }
    if (was) { was.y0 = y - 0.1; was.y1 = y + 1.7; return; }
    const p = { x: l.x, z: l.z, r: 0.24, y0: y - 0.1, y1: y + 1.7 };
    this.bodies.set(l, p); W.add(all(p));
  }

  private update(dt: number) {
    const { g, busy } = this, P = g.player, W = g.world;
    if ((this.clock -= dt) <= 0) {
      this.clock = 1;
      this.hour = chicagoHour(g.stage.conditions.time);
      for (const l of this.list) {
        if (this.lent.has(l)) continue;
        const on = Math.hypot(l.x - P.x, l.z - P.z) < NEAR && W.isReady(l.x, l.z, 4) && this.around(l), q = this.shown.get(l);
        if (on) {
          const y = W.floor(l.x, l.z, l.y === undefined ? W.surface(l.x, l.z).y + 0.25 : l.y + 0.6).y; // on paving, but not on top of the bench they sit on
          if (q) q.y = y; // the floor of a hand-built place can come a moment after them
          else this.shown.set(l, this.people.add({ x: l.x, y, z: l.z, yaw: l.yaw, mode: l.mode ?? 'stand', seat: l.seat, pose: l.pose, scale: l.scale ?? 1, folk: l.folk }));
          if (!l.led) this.body(l, y);
        } else if (q && busy?.l !== l) { this.people.remove(q); this.shown.delete(l); this.body(l, null); }
      }
    }
    if (busy && (busy.t -= dt) <= 0) this.busy = null;
    const near: [number, Local, Person][] = [];
    this.eye.x = P.x; this.eye.y = P.y + 1.55; this.eye.z = P.z;
    for (const [l, q] of this.shown) {
      if (this.lent.has(l)) continue;
      const d = Math.hypot(l.x - P.x, l.z - P.z), close = d < 4.5 && Math.abs(P.y - q.y) < 2.5, talking = this.busy?.l === l;
      if (d < MARK && Math.abs(P.y - q.y) < 6) near.push([d, l, q]);
      if (l.led) l.led(q, dt, talking ? (this.busy!.wave ? 'wave' : 'talk') : null); else {
        // Look at whoever comes close, then go back to what they were doing.
        const to = close || talking ? Math.atan2(l.x - P.x, l.z - P.z) : l.yaw;
        let t = (to - q.yaw) % (Math.PI * 2);
        if (t > Math.PI) t -= Math.PI * 2; else if (t < -Math.PI) t += Math.PI * 2;
        if (l.mode !== 'sit') q.yaw += t * (1 - Math.exp(-6 * dt));
        if (!talking) { q.mode = l.mode ?? 'stand'; q.pose = l.pose; } else if (l.mode !== 'sit') q.pose = null;
        q.look = close || talking ? this.eye : null;
      }
      if (close && d < TALK && g.garage.walking && !g.act && !talking) g.prompts.offer({ label: `Talk to ${l.name}, ${l.job}`, dist: d + 0.4, act: () => this.talk(l, q) });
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
  }

  private talk(l: Local, q: Person) {
    const { g } = this, n = this.heard(l), k = l.lines.length, i = n < k ? n : k > 1 ? 1 + ((n - 1) % (k - 1)) : 0, s = l.lines[i];
    this.busy = { l, t: 3.5, wave: !n };
    if (!l.led) q.mode = l.mode === 'sit' ? 'sit' : n ? 'stand' : 'wave';
    g.hud.line(l.name, typeof s === 'function' ? s(g) : s, 5.5);
    g.store.data.counts[`met:${l.id}`] = n + 1;
    g.store.touch();
    if (!n) g.progress.gain(MEET, `Met ${l.name}, ${l.job}`); else if (n < k) g.progress.gain(MORE, `Talked to ${l.name}`);
    if (!n && this.met >= 10) g.quests.complete('talk');
    l.then?.(g);
  }

  /** Someone near waves back. */
  private waved() {
    const { g } = this, P = g.player;
    let best: [number, Local, Person] | null = null;
    for (const [l, q] of this.shown) { const d = Math.hypot(l.x - P.x, l.z - P.z); if (d < 10 && !this.lent.has(l) && (!best || d < best[0])) best = [d, l, q]; }
    if (!best) return;
    const [, l, q] = best, k = `hi:${l.id}`;
    this.busy = { l, t: 2.4, wave: true };
    if (!l.led) q.mode = l.mode === 'sit' ? 'sit' : 'wave';
    if (g.store.data.counts[k]) return;
    g.store.data.counts[k] = 1;
    g.store.touch();
    g.progress.gain(WAVE, `${l.name} waved back`);
  }
}
