import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Input } from '../core/input';
import type { Prompts } from '../core/prompts';
import type { Fx } from '../render/fx';
import { U } from '../render/materials';
import { HEIGHT, RADIUS, type Player } from '../player/player';
import { C } from '../world/classes';
import type { Prism } from '../world/collision';
import type { World } from '../world/world';
import type { Avatar } from './avatar';
import { byId, IDLE, Vehicle, type Def, type Drive } from './vehicles';

const SOFT = new Set<number>([C.LAWN, C.GRASS, C.SAND, C.MEADOW, C.WOODS, C.FLOWERS, C.PITCH, C.INFIELD, C.DIRT]);

const ROAD = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT]);

/** Parked vehicles farther away than this are removed. */
export const FORGET = 180;

/** Thumb-stick feel for driving: a dead zone, then a quick rise, so a tilted thumb does not cost speed. */
const steer = (v: number, dead: number) => (Math.abs(v) < dead ? 0 : Math.sign(v) * Math.min(1, ((Math.abs(v) - dead) / (1 - dead)) * 1.35));

interface Hooks {
  /** Short message at the bottom of the screen. */
  say: (text: string) => void;
  unlocked: (d: Def) => boolean;
  /** A reason the player cannot use a vehicle now, or null. */
  busy: () => string | null;
  /** Under a roof, inside a building. */
  indoors: () => boolean;
}

/** The player's one personal vehicle: spawning, riding, parking, removing. */
export class Garage {
  current: Vehicle | null = null;
  riding = false;
  /** Vehicles shrinking out of sight. */
  private ghosts: Vehicle[] = [];
  private solid: Prism | null = null;
  private lampAuto = true;
  private lampOn = false;
  private edgeSaid = 0;
  private spray = 0;
  private stepT = 0;

  constructor(private world: World, private scene: THREE.Object3D, private player: Player, private avatar: Avatar, private fx: Fx, private hooks: Hooks) {}

  get def(): Def | null { return this.riding ? this.current!.def : null; }
  /** Wearing the jetpack but standing on something. */
  get walking() { return !this.riding || (this.def!.kind === 'pack' && this.current!.grounded); }
  get flying() { return this.riding && (this.def!.kind === 'air' || this.def!.kind === 'pack') && !this.current!.grounded; }

  /** Bring a vehicle to the player and get on. Pressing the same key again puts it away. */
  summon(id: string): boolean {
    const d = byId(id), P = this.player, v = this.current, no = (t: string) => { this.hooks.say(t); audio.play('nope'); return false; };
    if (!this.hooks.unlocked(d)) return no(d.hunt ? 'Not yet. A small door at the ballpark has three locks.' : `${d.name} unlocks at ${d.xp.toLocaleString('en-US')} XP`);
    const busy = this.hooks.busy();
    if (busy) return no(busy);
    const air = d.kind === 'air' || d.kind === 'pack';
    if (this.riding && v) {
      if (v.def.id === id) return this.leave(true);
      if (this.flying && !air) return no('Land first');
    }
    const x = P.x, z = P.z, y = this.riding && v ? v.y : P.y;
    if (d.kind === 'pack') {
      const w = this.world.surface(x, z);
      if (this.world.ceiling(x, z, y + 1) < y + 2.4) return no('No room to take off. Step outside first.');
      this.retire();
      this.take(new Vehicle(d, this.world), x, w.water && y < w.y ? w.y : y, z, P.yaw);
      this.avatar.wear(this.current!.model.root);
      this.current!.grounded = !(w.water && y <= w.y + 0.1) && !this.isAloft(x, y, z);
      if (!this.current!.grounded) this.current!.vy = 3;
      return true;
    }
    if (!this.riding && !d.hunt && this.hooks.indoors()) return no(`Not in here. Step outside for the ${d.name.toLowerCase()}.`);
    const swap = this.flying && air, spot = swap ? this.midair(d, x, y, z, P.yaw) : d.kind === 'water' ? this.findWater(d, x, z) : this.findSpot(d, x, y, z, P.yaw);
    if (!spot) return no(d.kind === 'water' ? 'No open water close by. Try the lake, a harbor or a lagoon.' : this.world.surface(x, z).water ? 'Get to shore first' : d.r > 0.8 && d.kind !== 'air' ? `The ${d.name.toLowerCase()} would not get out of here again` : `No room for the ${d.name.toLowerCase()} here`);
    this.retire();
    this.take(new Vehicle(d, this.world), spot[0], swap ? y : spot[1], spot[2], spot[3]);
    if (swap) this.current!.grounded = false;
    this.scene.add(this.current!.model.root);
    P.yaw = spot[3];
    return true;
  }

  private isAloft(x: number, y: number, z: number) { return y - this.world.floor(x, z, y + 0.3).y > 0.8; }

  private take(v: Vehicle, x: number, y: number, z: number, yaw: number) {
    this.current = v;
    this.riding = true;
    v.place(x, y, z, yaw);
    v.live = true;
    audio.play('pop');
    this.fx.burst(x, y + 0.3, z, 10, 2.2, { color: 0xffffff, alpha: 0.5, life: 0.5, size: 0.3, grow: 0.8, fall: 0, up: 1.2 });
  }

  /** Change from one aircraft to another without landing, if there is room for the new one. */
  private midair(d: Def, x: number, y: number, z: number, yaw: number): [number, number, number, number] | null {
    const W = this.world, tight = d.off.some((o) => { const px = x - Math.sin(yaw) * o, pz = z - Math.cos(yaw) * o, p = W.collision.resolve(px, pz, y, y + d.h, d.r, 0); return p.hx || p.hz || W.slab(px, pz, y, y + d.h); });
    return tight ? null : [x, y, z, yaw];
  }

  /** Would someone at (x, z) be put into an enclosure at (px, pz)? */
  private intoPen(x: number, z: number, px: number, pz: number) { const W = this.world, pen = W.enclosed(px, pz); return !!pen && pen !== W.enclosed(x, z); }

  /** Nearest place the vehicle fits, at the player's level. Cars and buses come to the nearest street if one is close, and stand the way the road is open. */
  private findSpot(d: Def, x: number, y: number, z: number, yaw: number): [number, number, number, number] | null {
    const W = this.world, v = new Vehicle(d, W), car = d.kind === 'ground' && d.r > 0.8, shut = new Set<string>(), RINGS = [0, 1.5, 3, 5, 7.5, 10, 13, 16, 20, 24];
    /** Height of the ground there, or null when it is no place for this. */
    const level = (px: number, pz: number, most: number) => { const f = W.floor(px, pz, y + 1.2), top = f.kind === 'water' ? W.surface(px, pz).y : f.y /* the hovercraft comes to a swimmer, too */; return Math.abs(top - y) > (f.kind === 'water' ? 1.6 : most) || (f.kind === 'water' && d.kind !== 'hover') || this.intoPen(x, z, px, pz) ? null : top; };
    const find = (road: boolean): [number, number, number, number] | null => {
      for (const r of road ? RINGS : RINGS.slice(0, 7)) for (let i = 0; i < (r ? 14 : 1); i++) {
        const a = yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 7), px = x - Math.sin(a) * r, pz = z - Math.cos(a) * r;
        if (road && !ROAD.has(W.classAt(px, pz))) continue;
        const top = level(px, pz, r > 13 ? 3 : 1.2);
        if (top === null) continue;
        let best: [number, number, number, number] | null = null, far = -1;
        for (const t of car ? [0, 0.39, -0.39, 0.79, -0.79, 1.18, -1.18, 1.57, -1.57, 2.36, -2.36, 3.14] : r > 2 || d.off.length > 2 ? [0, 0.4, -0.4, 0.8, -0.8, 1.57] : [0]) {
          const h = v.fits(px, pz, yaw + t, top);
          if (h === null) continue;
          if (!car) { if (d.r > 0.8 && d.kind !== 'air' && !this.drivable(v, px, h, pz, shut)) break; return [px, h, pz, yaw + t]; }
          let run = 0, e: number | null = h;
          while (run < 16 && (e = v.fits(px - Math.sin(yaw + t) * (run + 2), pz - Math.cos(yaw + t) * (run + 2), yaw + t, W.floor(px - Math.sin(yaw + t) * (run + 2), pz - Math.cos(yaw + t) * (run + 2), e + d.step).y)) !== null) run += 2;
          if (run > far + 3) { far = run; best = [px, h, pz, yaw + t]; }
          if (run >= 16) break;
        }
        if (best && this.drivable(v, px, best[1], pz, shut)) return best;
      }
      return null;
    };
    const out = (car && find(true)) || find(false);
    v.dispose();
    return out;
  }

  /** Does a way that is wide enough lead 30 m away from here? A cab in a yard behind the houses would never get out. What has been looked at in vain is kept in `shut`. */
  private drivable(v: Vehicle, x: number, y: number, z: number, shut: Set<string>): boolean {
    const W = this.world, d = v.def, key = (i: number, j: number) => `${i},${j}`, i0 = Math.round(x), j0 = Math.round(z), seen = new Set([key(i0, j0)]), edge: [number, number, number][] = [[i0, j0, y]];
    if (shut.has(key(i0, j0))) return false;
    for (let n = 0; edge.length && n < 900; n++) {
      let b = 0, far = -1;
      edge.forEach(([i, j], k) => { const e = Math.hypot(i - i0, j - j0); if (e > far) { far = e; b = k; } });
      if (far > 30) return true;
      const [i, j, h] = edge.splice(b, 1)[0];
      for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const u = i + p, w = j + q, k = key(u, w);
        if (seen.has(k)) continue;
        seen.add(k);
        const f = W.floor(u, w, h + d.step);
        if ((f.kind === 'water' && d.kind !== 'hover') || W.ceiling(u, w, Math.max(f.y, h - 1) + 0.6) < f.y + d.h) continue;
        const s = W.surface(u, w), c = W.collision.resolve(u, w, f.kind === 'water' ? s.y : f.y, f.y + d.h, d.r, d.step * 0.9);
        if (c.hx || c.hz || (!s.water && s.y > h + d.step + 0.05)) continue;
        edge.push([u, w, f.kind === 'water' ? s.y : f.y]);
      }
    }
    for (const k of seen) shut.add(k);
    return false;
  }

  /** Water from which a boat of this size gets away: 70 m from where it is, or as far as a small pond goes. Cells are 2.5 m; `known` keeps what was found out. */
  private leads(v: Vehicle, x: number, z: number, known: Map<string, boolean>): boolean {
    const S = 2.5, key = (i: number, j: number) => `${i},${j}`, i0 = Math.round(x / S), j0 = Math.round(z / S), q: [number, number][] = [[i0, j0]], seen = new Set([key(i0, j0)]);
    let ok = known.get(key(i0, j0)), all = 0;
    if (ok !== undefined) return ok;
    while (q.length && !ok) {
      const [i, j] = q.shift()!;
      if (Math.hypot(i - i0, j - j0) * S > 70 || ++all > 5000) { ok = true; break; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (seen.has(k)) continue; seen.add(k); if (v.afloat((i + a) * S, (j + b) * S)) q.push([i + a, j + b]); }
    }
    ok ??= all * S * S > 900; // a pond: 900 m2 are enough for a round in a swan
    for (const k of seen) known.set(k, ok);
    return ok;
  }

  /** Nearest open water that leads somewhere, with the bow toward the most room. */
  private findWater(d: Def, x: number, z: number): [number, number, number, number] | null {
    const v = new Vehicle(d, this.world), known = new Map<string, boolean>();
    let out: [number, number, number, number] | null = null;
    for (let r = 0; r <= 60 && !out; r += 2.5) {
      let best = -1;
      for (let i = 0; i < (r ? 20 : 1); i++) {
        const a = (i / 20) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        if (!this.world.surface(px, pz).water || this.intoPen(x, z, px, pz) || !v.afloat(px, pz) || !this.leads(v, px, pz, known)) continue;
        for (let t = 0; t < 8; t++) {
          const yaw = (t * Math.PI) / 4, h = v.fits(px, pz, yaw);
          if (h === null) continue;
          let room = 0;
          while (room < 60 && this.world.surface(px - Math.sin(yaw) * (room + 4), pz - Math.cos(yaw) * (room + 4)).water) room += 4;
          if (room > best) { best = room; out = [px, h, pz, yaw]; }
        }
      }
    }
    v.dispose();
    return out;
  }

  /** Get on the parked vehicle. */
  mount() {
    const v = this.current;
    if (!v || this.riding) return;
    this.riding = true;
    v.live = true;
    this.unsolid();
    this.player.yaw = v.yaw;
    audio.play('mount');
  }

  /** Get off. With `away` the vehicle is put away instead of parked. */
  leave(away = false): boolean {
    const v = this.current, P = this.player, W = this.world;
    if (!v || !this.riding) return false;
    const pack = v.def.kind === 'pack', down = v.down;
    if ((v.def.kind === 'air' || pack) && !down && !(pack && W.surface(v.x, v.z).water && v.y < W.surface(v.x, v.z).y + 0.4 && this.isWet(v))) { this.hooks.say('Land first'); audio.play('nope'); return false; }
    const at = pack ? [v.x, v.y, v.z] : this.exit(v);
    if (!at) { this.hooks.say('No room to get off here'); audio.play('nope'); return false; }
    this.riding = false;
    v.live = false;
    v.speed = v.vx = v.vz = 0;
    P.x = at[0]; P.y = at[1]; P.z = at[2];
    P.vx = P.vy = P.vz = 0;
    P.eyeY = P.y + 1.66;
    P.grounded = false;
    if (pack || away) this.retire(); else this.makeSolid(v);
    audio.play('mount', 0.7);
    return true;
  }
  private isWet(v: Vehicle) { return this.world.floor(v.x, v.z, v.y + 0.5).kind === 'water'; }

  /** A free spot beside the vehicle. Boats prefer dry land or a dock. */
  private exit(v: Vehicle): [number, number, number] | null {
    const W = this.world, d = v.def, wet = d.kind === 'water', nose = Math.max(...d.off), tail = Math.min(...d.off), free = (f: number, s: number, deep = 1.3, r = RADIUS + 0.03): [number, number, number] | null => {
      const [x, z] = v.forward(f, s);
      if (!W.inPlay(x, z) || this.intoPen(v.x, v.z, x, z)) return null;
      const g = W.floor(x, z, v.y + 2.7), y = g.kind === 'water' ? W.surface(x, z).y - 1.2 : g.y;
      if (g.kind !== 'water' && (g.y > v.y + (wet ? 2.7 : 1.3) || g.y < v.y - (wet ? 2.7 : deep))) return null;
      const p = W.collision.resolve(x, z, y, y + HEIGHT, r, 0.5);
      return p.hx || p.hz || W.ceiling(x, z, y + 0.5) < y + HEIGHT ? null : [x, y, z];
    };
    /** No fence or wall between the vehicle and that spot. */
    const open = (f: number, s: number, y: number) => { const m = Math.max(tail, Math.min(nose, f)), n = Math.ceil(Math.hypot(f - m, s) / 0.2), h = Math.max(v.y, y) + 0.9; for (let i = 1; i < n; i++) { const [x, z] = v.forward(m + ((f - m) * i) / n, (s * i) / n), p = W.collision.resolve(x, z, h, h + 0.6, 0.06, 0); if (p.hx || p.hz) return false; } return true; };
    const seat = d.seat?.hip[0] ?? d.eye[0], side = d.r + RADIUS + 0.25, end = nose + d.r + 0.6, spots: [number, number][] = [[seat, -side], [seat, side], [0, -side], [0, side], [-end, 0], [end, 0], [-end, -side], [-end, side], [end, -side], [end, side]];
    if (!wet) for (let r = 1; r < 5; r++) spots.push([-end - r, 0], [end + r, 0]); // in a slit too narrow for a person: at its ends
    if (wet) for (let r = 1; r < 4; r++) for (let i = 0; i < 16; i++) spots.push([Math.cos(i * 0.3927) * (end + r), Math.sin(i * 0.3927) * (side + r)]);
    // Level with it, or a jump down, for aircraft come to rest on parked cars and walls. On the far side of a fence only if there is nothing else.
    let water: [number, number, number] | null = null;
    for (const fair of [true, false]) {
      for (const deep of wet ? [2.7] : [1.3, 3.4]) for (const [f, s] of spots) {
        const q = free(f, s, deep);
        if (!q || (fair && !open(f, s, q[1]))) continue;
        if (W.floor(q[0], q[2], v.y + 2.7).kind === 'water') water ??= q; else return q;
      }
      if (water) return water;
      // Where a bike gets through so does its rider, if need be some steps back.
      for (let r = 0; r < 7; r += 0.5) for (const k of [-r, r]) { const q = free(k, 0, 1.3, RADIUS); if (q && (!fair || open(k, 0, q[1]))) return q; }
    }
    return null;
  }

  private makeSolid(v: Vehicle) {
    this.unsolid();
    if (v.def.kind === 'water') return;
    const l = Math.max(...v.def.off) + v.def.r * 0.8, l2 = -Math.min(...v.def.off) + v.def.r * 0.8, w = v.def.r * 0.85, c = [v.forward(l, w), v.forward(l, -w), v.forward(-l2, -w), v.forward(-l2, w)], xs = c.map((q) => q[0]), zs = c.map((q) => q[1]);
    this.solid = { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs), z0: v.y - 0.2, z1: v.y + Math.min(v.def.h, v.def.r < 0.5 ? 1 : v.def.h) * 0.92, rings: [new Float32Array(c.flat())], style: -1 };
    this.world.collision.add({ prisms: [this.solid], segs: [], posts: [] });
  }
  private unsolid() { if (this.solid) this.world.collision.remove({ prisms: [this.solid], segs: [], posts: [] }); this.solid = null; }

  /** Remove the current vehicle with a small puff. */
  retire(instant = false) {
    const v = this.current;
    if (!v) return;
    this.unsolid();
    this.current = null;
    this.riding = false;
    v.live = false;
    if (v.def.kind === 'pack') { this.avatar.wear(null); v.dispose(); return; }
    if (instant) { v.dispose(); return; }
    v.leaving = true;
    v.age = 0;
    this.ghosts.push(v);
    this.fx.burst(v.x, v.y + 0.5, v.z, 8, 1.6, { color: 0xffffff, alpha: 0.45, life: 0.5, size: 0.35, grow: 1, fall: 0, up: 1 });
    audio.play('poof', 0.6);
  }

  /** After a teleport: nothing follows. */
  forget() { this.retire(true); }
  /** Is it parked close to here? Then a jump to this place leaves it alone. */
  parkedBy(x: number, z: number) { const v = this.current; return !!v && !this.riding && Math.hypot(v.x - x, v.z - z) < 14; }

  /** One frame of driving, or of looking after the parked vehicle. */
  update(dt: number, input: Input, prompts: Prompts, wind: number) {
    for (const g of this.ghosts) { g.age += dt; g.pose(0); if (g.age > 0.25) g.dispose(); }
    this.ghosts = this.ghosts.filter((g) => g.age <= 0.25);
    if (input.active && input.hit('KeyF')) { this.lampOn = !this.lit; this.lampAuto = false; audio.play('click'); }
    const v = this.current, P = this.player;
    this.edgeSaid = Math.max(0, this.edgeSaid - dt);
    if (v) {
      v.wind = wind;
      if (!this.riding) {
        const far = Math.hypot(v.x - P.x, v.z - P.z);
        if (far > FORGET) { this.retire(true); this.hooks.say(`${v.def.name} left behind. Call it again any time.`); } else {
          // Neither its own box nor the traffic may push it away.
          const box = !!this.solid, M = this.world.collision.moving, cars = M.splice(0);
          this.unsolid();
          v.update(dt, IDLE);
          M.push(...cars);
          if (box) this.makeSolid(v);
          // A boat is boarded over its side: from a dock one stands farther from its middle than from its hull.
          const gap = v.def.kind === 'water' ? Math.min(...v.def.off.map((o) => { const [x, z] = v.forward(o); return Math.hypot(x - P.x, z - P.z); })) - v.def.r : 9;
          if ((far < v.def.r + Math.max(...v.def.off) + 1.7 || gap < 4.6) && Math.abs(v.y - P.y) < 3.2) prompts.offer({ label: `Ride the ${v.def.name.toLowerCase()}`, dist: Math.min(far, gap + 1), act: () => this.mount() });
        }
      } else this.drive(dt, input, v);
    }
    this.light();
    this.sounds();
  }

  private drive(dt: number, input: Input, v: Vehicle) {
    const P = this.player, d = v.def, aim = d.kind === 'air' || d.kind === 'pack';
    let [fwd, right] = input.move();
    if (!aim && (input.stick[0] || input.stick[1])) { fwd = steer(fwd, 0.22); right = steer(right, 0.12); }
    if (fwd < -0.4) P.autoRun = false;
    if (P.autoRun) fwd = 1;
    const side = -right + (aim ? 0 : (input.held('ArrowLeft') ? 1 : 0) - (input.held('ArrowRight') ? 1 : 0));
    if (aim) P.yaw += ((input.held('ArrowLeft') ? 1 : 0) - (input.held('ArrowRight') ? 1 : 0)) * 1.9 * dt;
    if (input.active && input.hit('KeyH')) audio.play(d.horn);
    if (d.kind === 'pack' && v.grounded) {
      // Walking with the pack on. Space takes off.
      v.x = P.x; v.y = P.y; v.z = P.z; v.vx = P.vx; v.vz = P.vz;
      v.yaw = P.yaw;
      if (input.held('Space') || (P.vy < -9 && !P.grounded)) { v.grounded = false; v.vy = Math.max(5, v.vy); v.y += 0.05; audio.play('pop', 0.5); } else { v.pose(dt); if (P.swimming) v.grounded = true; return; }
    }
    const q: Drive = { fwd, side: Math.max(-1, Math.min(1, side)), up: (input.held('Space') ? 1 : 0) - (input.held('KeyC') ? 1 : 0), boost: input.held('ShiftLeft', 'ShiftRight'), jump: input.held('Space'), brake: input.held('Space') && !d.jump, yaw: P.yaw };
    const yaw0 = v.yaw, was = v.grounded;
    v.update(dt, q);
    if (!aim) P.yaw += v.yaw - yaw0; // the view turns with the vehicle
    P.x = v.x; P.z = v.z; P.y = v.y; P.vx = v.vx; P.vz = v.vz; P.vy = v.vy;
    P.grounded = false; P.swimming = false;
    P.eyeY = v.y + d.eye[1];
    if (d.kind === 'pack' && v.grounded && !was) { P.grounded = true; P.vy = 0; audio.play('land', 0.5); this.fx.burst(v.x, v.y + 0.1, v.z, 8, 2.4, { color: 0xcfc7b8, alpha: 0.4, life: 0.6, size: 0.3, grow: 1, fall: 0, up: 0.3 }); }
    const b = v.takeBump();
    if (b > 0.12) audio.play(d.kind === 'water' ? 'splash' : 'bump', b);
    if (v.edge && !this.edgeSaid) { this.edgeSaid = 6; this.hooks.say('Edge of the map'); }
    if (v.sunk) {
      this.fx.foam.add(v.x, this.world.surface(v.x, v.z).y + 0.05, v.z, 1.2, 2, 1.4, 0.9);
      this.fx.burst(v.x, this.world.surface(v.x, v.z).y + 0.2, v.z, 26, 3.2, { color: 0xe8f4f8, life: 0.9, size: 0.3, up: 4 });
      audio.play('splash');
      const home = v.shore;
      this.riding = false;
      v.live = false;
      P.y = this.world.surface(v.x, v.z).y - 1.2;
      P.vx = P.vz = P.vy = 0;
      const y = home && v.fits(home[0], home[1], home[2]);
      if (home && y !== null && typeof y === 'number') { v.place(home[0], y, home[1], home[2]); this.makeSolid(v); this.hooks.say(`The ${d.name.toLowerCase()} does not float. It is back on shore.`); } else { this.retire(true); this.hooks.say(`The ${d.name.toLowerCase()} does not float`); }
      return;
    }
    this.trail(dt, v);
  }

  /** Spray, dust and smoke. */
  private trail(dt: number, v: Vehicle) {
    this.spray += dt;
    const d = v.def, s = Math.abs(v.speed), fx = this.fx;
    if (this.spray < 0.03) return;
    this.spray = 0;
    const r = () => Math.random() - 0.5;
    if (d.kind === 'water' && v.grounded && s > 1.5) {
      const y = this.world.surface(v.x, v.z).y + 0.05, stern = Math.min(...d.off) - d.r * 0.8, [bx, bz] = v.forward(stern), big = Math.min(1, s / 14);
      fx.foam.add(bx + r() * d.r * 0.8, y, bz + r() * d.r * 0.8, d.r * (0.5 + 0.3 * big), 2.2 + 2.6 * big, 0.35 + 0.35 * big, 0.12 + 0.62 * big);
      for (const k of [1, -1]) {
        const [px, pz] = v.forward(Math.max(...d.off) * 0.5, k * d.r * 0.95);
        fx.foam.add(px, y, pz, 0.28 + 0.3 * big, 1.3 + big, 0.7 + 0.9 * big, 0.12 + 0.55 * big);
        if (s > 6) fx.add(px, y + 0.15, pz, Math.cos(v.yaw) * k * 2.6 + r() + v.vx * 0.4, 1.9 * big + r() * 0.6, -Math.sin(v.yaw) * k * 2.6 + r() + v.vz * 0.4, 0.55, 0.10 + 0.08 * big, 0xf4fafc, 0.75, 0.1, 9);
      }
    } else if (d.kind === 'hover' && s + v.throttle * 3 > 2) {
      const wet = this.world.surface(v.x, v.z).water, [px, pz] = v.forward(r() * 3.4, (Math.random() < 0.5 ? 1 : -1) * 1.3);
      if (wet) fx.foam.add(px, this.world.surface(px, pz).y + 0.05, pz, 0.6, 1.8, 0.8, 0.6);
      fx.add(px, v.y + 0.25, pz, r() * 2, 0.9, r() * 2, 0.8, 0.3, wet ? 0xeaf5f8 : 0xcdbf9f, wet ? 0.4 : 0.24, 1.2, 1);
    } else if (d.kind === 'pack' && !v.grounded) {
      const [px, pz] = v.forward(-0.2, r() * 0.3);
      fx.add(px, v.y + 0.75, pz, v.vx * 0.5 + r(), -4 + v.vy * 0.5, v.vz * 0.5 + r(), 0.7, 0.16, 0xf0ece4, 0.3 * (0.4 + v.throttle), 0.9, 0);
      const g = this.world.floor(v.x, v.z, v.y).y;
      if (v.y - g < 3) fx.add(v.x + r(), g + 0.1, v.z + r(), r() * 5, 0.5, r() * 5, 0.7, 0.3, 0xcfc7b8, 0.25, 1.4, 0);
    } else if (d.kind === 'ground' && v.grounded && s > 5 && (v.cls === C.SAND || v.cls === C.DIRT || v.cls === C.INFIELD || U.uSnow.value > 0.3)) {
      const [px, pz] = v.forward(-d.base / 2);
      fx.add(px + r() * d.r, v.y + 0.1, pz + r() * d.r, r(), 1.1, r(), 0.8, 0.3, U.uSnow.value > 0.3 ? 0xf2f6fa : 0xdcc797, 0.35, 0.9, 1);
    } else if (d.kind === 'ground' && v.grounded && s > 5 && U.uWet.value > 0.4) {
      const [px, pz] = v.forward(-d.base / 2 - 0.3);
      fx.add(px + r() * d.r, v.y + 0.1, pz + r() * d.r, r(), 1.3, r(), 0.5, 0.18, 0xdfe8ec, 0.3, 0.5, 5);
    }
  }

  get lit() { return this.lampAuto ? this.riding && !!this.def!.lamp && U.uNight.value > 0.35 : this.lampOn; }

  private light() {
    const on = this.lit, P = this.player, v = this.riding ? this.current : null, p = U.uBeamP.value, q = U.uBeamD.value;
    if (!on) { p.w = 0; return; }
    const L = v?.def.lamp;
    if (v && L) {
      const [x, z] = v.forward(L[0]), dip = v.def.kind === 'air' ? -0.42 : -0.055 + Math.sin(v.pitch), s = Math.sin(v.yaw), c = Math.cos(v.yaw), n = Math.hypot(1, dip);
      p.set(x, v.y + L[1] + v.pitch * L[0], z, 1.7);
      q.set(-s / n, dip / n, -c / n, 0.86);
    } else {
      const cp = Math.cos(P.pitch);
      p.set(P.x + Math.cos(P.yaw) * 0.18, P.eyeY - 0.15, P.z - Math.sin(P.yaw) * 0.18, 1.25);
      q.set(-Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp, 0.93);
    }
  }

  private sounds() {
    const v = this.riding ? this.current : null, kind = v?.def.sound ?? 'none', s = v ? Math.min(1, Math.abs(v.speed) / v.def.fast) : 0, t = v?.throttle ?? 0;
    audio.loop('engine', kind === 'engine' ? 0.10 + 0.10 * t : 0, 0.8 + s * 2.4 - Math.floor(s * 3.2) * 0.45 + t * 0.2);
    audio.loop('motor', kind === 'motor' ? 0.02 + 0.10 * Math.max(t * 0.6, s) : 0, 0.5 + s * 2.2);
    audio.loop('jet', kind === 'jet' && !v!.grounded ? 0.07 + 0.15 * t : 0, 0.75 + 0.5 * t);
    audio.loop('rotor', kind === 'rotor' ? 0.20 + 0.10 * t : 0, 0.9 + 0.2 * t);
    audio.loop('hover', kind === 'hover' ? 0.10 + 0.14 * t : 0, 0.75 + 0.5 * t);
    audio.loop('hum', kind === 'hum' ? 0.35 + 0.35 * t : 0, 0.8 + 0.7 * s);
    audio.loop('water', v?.def.kind === 'water' ? 0.03 + 0.2 * s : this.player.swimming ? 0.03 : 0, 0.8 + 0.4 * s);
    audio.loop('wind', Math.min(0.22, Math.max(0, Math.hypot(this.player.vx, this.player.vz, this.player.vy) - 9) * 0.006), 0.8 + s * 0.5);
  }

  /** Footsteps, by surface. */
  steps(dt: number) {
    const P = this.player, v = Math.hypot(P.vx, P.vz);
    if (!P.grounded || v < 1 || !this.walking) { this.stepT = 0.2; return; }
    this.stepT -= dt * (1.05 + v * 0.22);
    if (this.stepT <= 0) { this.stepT += 0.5; const c = P.on.cls; audio.play((P.on.kind === 'deck' && c !== C.PAVED && !SOFT.has(c)) || c === C.PLATFORM ? 'step-metal' : SOFT.has(c) || U.uSnow.value > 0.3 ? 'step-soft' : 'step', v > 5 ? 1 : 0.6); }
  }
}
