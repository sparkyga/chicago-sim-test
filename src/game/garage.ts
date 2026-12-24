import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Input } from '../core/input';
import type { Prompts } from '../core/prompts';
import type { Fx } from '../render/fx';
import { Wake } from '../render/wake';
import { U } from '../render/materials';
import { HEIGHT, RADIUS, type Player } from '../player/player';
import { C } from '../world/classes';
import type { Prism } from '../world/collision';
import type { World } from '../world/world';
import type { Avatar } from './avatar';
import { Pilot, type Steering } from './pilot';
import { byId, IDLE, Vehicle, type Def, type Drive } from './vehicles';

const SOFT = new Set<number>([C.LAWN, C.GRASS, C.SAND, C.MEADOW, C.WOODS, C.FLOWERS, C.PITCH, C.INFIELD, C.DIRT]);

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
  /** How the seaplane is steered. */
  steering: () => Steering & { calm: boolean };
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
  private wake = new Wake(); private had = 0; private stir = 0;
  /** Flies the seaplane. */
  readonly pilot: Pilot;

  constructor(private world: World, private scene: THREE.Object3D, private player: Player, private avatar: Avatar, private fx: Fx, private hooks: Hooks) { scene.add(this.wake.mesh); this.pilot = new Pilot(world, scene, fx, hooks.say); }

  get def(): Def | null { return this.riding ? this.current!.def : null; }
  /** Wearing the jetpack but standing on something. */
  get walking() { return !this.riding || (this.def!.kind === 'pack' && this.current!.grounded); }
  get flying() { return this.riding && (this.def!.kind === 'air' || this.def!.kind === 'pack' || this.def!.kind === 'plane') && !this.current!.grounded; }

  /** Bring a vehicle to the player and get on. Pressing the same key again puts it away. */
  summon(id: string): boolean {
    const d = byId(id), P = this.player, v = this.current, no = (t: string) => { this.hooks.say(t); audio.play('nope'); return false; };
    if (!this.hooks.unlocked(d)) return no(d.hunt ? 'Not yet. A small door at the ballpark has three locks.' : `${d.name} unlocks at ${d.xp.toLocaleString('en-US')} XP`);
    const busy = this.hooks.busy();
    if (busy) return no(busy);
    const air = d.kind === 'air' || d.kind === 'pack' || d.kind === 'plane';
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
    const swap = this.flying && air, spot = swap ? this.midair(d, x, y, z, P.yaw) : d.kind === 'water' ? this.findWater(d, x, z) : d.kind === 'plane' ? this.findWater(d, x, z, 90, 240, 110) : this.findSpot(d, x, y, z, P.yaw);
    if (!spot) return no(d.kind === 'water' ? 'No open water close by. Try the lake, a harbor or a lagoon.' : d.kind === 'plane' ? 'It needs a stretch of open water. The lake has plenty.' : this.world.surface(x, z).water ? 'Get to shore first' : `No room for the ${d.name.toLowerCase()} here`);
    this.retire();
    this.take(new Vehicle(d, this.world), spot[0], swap ? y : spot[1], spot[2], spot[3]);
    if (swap) { this.current!.grounded = false; this.current!.flight?.launch(Math.max(36, Math.min(60, Math.hypot(P.vx, P.vz)))); }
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

  /** Put the player on a vehicle at an exact spot, whether it is unlocked or not: a race lends it. */
  board(id: string, x: number, z: number, yaw: number): Vehicle {
    const W = this.world, w = W.surface(x, z), v = new Vehicle(byId(id), W);
    this.retire(true);
    this.take(v, x, w.water ? w.y : W.floor(x, z, w.y + 2).y, z, yaw);
    if (v.def.kind === 'pack') this.avatar.wear(v.model.root); else this.scene.add(v.model.root);
    this.player.yaw = yaw;
    return v;
  }

  /** Change from one aircraft to another without landing, if there is room for the new one. */
  private midair(d: Def, x: number, y: number, z: number, yaw: number): [number, number, number, number] | null {
    const W = this.world, tight = d.off.some((o) => { const px = x - Math.sin(yaw) * o, pz = z - Math.cos(yaw) * o, p = W.collision.resolve(px, pz, y, y + d.h, d.r, 0); return p.hx || p.hz || W.slab(px, pz, y, y + d.h); });
    return tight ? null : [x, y, z, yaw];
  }

  /** Would someone at (x, z) be put into an enclosure at (px, pz)? */
  private intoPen(x: number, z: number, px: number, pz: number) { const W = this.world, pen = W.enclosed(px, pz); return !!pen && pen !== W.enclosed(x, z); }

  /** Nearest place the vehicle fits, at the player's level. */
  private findSpot(d: Def, x: number, y: number, z: number, yaw: number): [number, number, number, number] | null {
    const v = new Vehicle(d, this.world), out: [number, number, number, number] | null = (() => {
      for (const r of [0, 1.5, 3, 5, 7.5, 10, 13]) for (let i = 0; i < (r ? 14 : 1); i++) {
        const a = yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 7), px = x - Math.sin(a) * r, pz = z - Math.cos(a) * r;
        const f = this.world.floor(px, pz, y + 1.2);
        if (Math.abs(f.y - y) > 1.2 || (f.kind === 'water' && d.kind !== 'hover') || this.intoPen(x, z, px, pz)) continue;
        for (const t of r > 2 || d.off.length > 2 ? [0, 0.4, -0.4, 0.8, -0.8, 1.57] : [0]) { const h = v.fits(px, pz, yaw + t, f.y); if (h !== null) return [px, h, pz, yaw + t] as [number, number, number, number]; }
      }
      return null;
    })();
    v.dispose();
    return out;
  }

  /** Nearest open water, with the bow toward the most room. */
  private findWater(d: Def, x: number, z: number, reach = 60, see = 60, least = 0): [number, number, number, number] | null {
    const v = new Vehicle(d, this.world);
    let out: [number, number, number, number] | null = null;
    for (let r = 0; r <= reach && !out; r += 2.5) {
      let best = least - 1;
      for (let i = 0; i < (r ? 20 : 1); i++) {
        const a = (i / 20) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        if (!this.world.surface(px, pz).water || this.intoPen(x, z, px, pz)) continue;
        for (let t = 0; t < 8; t++) {
          const yaw = (t * Math.PI) / 4, h = v.fits(px, pz, yaw);
          if (h === null) continue;
          let room = 0;
          while (room < see && this.world.surface(px - Math.sin(yaw) * (room + 4), pz - Math.cos(yaw) * (room + 4)).water) room += 4;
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
    const pack = v.def.kind === 'pack';
    if ((v.def.kind === 'air' || v.def.kind === 'plane' || pack) && !v.grounded && !(pack && W.surface(v.x, v.z).water && v.y < W.surface(v.x, v.z).y + 0.4 && this.isWet(v))) { this.hooks.say('Land first'); audio.play('nope'); return false; }
    if (v.flight && Math.abs(v.flight.v) > 9) { this.hooks.say('Let it slow down first'); audio.play('nope'); return false; }
    const at = pack ? [v.x, v.y, v.z] : this.exit(v);
    if (!at) { this.hooks.say('No room to get off here'); audio.play('nope'); return false; }
    this.riding = false;
    v.live = false;
    v.speed = v.vx = v.vz = 0;
    P.x = at[0]; P.y = at[1]; P.z = at[2];
    P.vx = P.vy = P.vz = 0;
    P.eyeY = P.y + 1.66;
    P.grounded = false;
    if (v.flight) { v.flight.v = 0; this.pilot.done(); }
    if (pack || away) this.retire(); else this.makeSolid(v);
    audio.play('mount', 0.7);
    return true;
  }
  private isWet(v: Vehicle) { return this.world.floor(v.x, v.z, v.y + 0.5).kind === 'water'; }

  /** A free spot beside the vehicle. Boats prefer dry land or a dock. */
  private exit(v: Vehicle): [number, number, number] | null {
    const W = this.world, d = v.def, wet = d.kind === 'water' || (!!v.flight && v.flight.wet), free = (x: number, z: number): [number, number, number] | null => {
      if (!W.inPlay(x, z) || this.intoPen(v.x, v.z, x, z)) return null;
      const f = W.floor(x, z, v.y + 2.3), s = W.surface(x, z), y = f.kind === 'water' ? s.y - 1.2 : f.y;
      if (f.kind !== 'water' && Math.abs(f.y - v.y) > (wet ? 2.3 : 1.3)) return null;
      const p = W.collision.resolve(x, z, y, y + HEIGHT, RADIUS + 0.03, 0.5);
      return p.hx || p.hz || W.ceiling(x, z, y + 0.5) < y + HEIGHT ? null : [x, y, z];
    };
    let water: [number, number, number] | null = null;
    const seat = d.seat?.hip[0] ?? d.eye[0], side = d.r + RADIUS + 0.25, end = Math.max(...d.off) + d.r + 0.6;
    const spots: [number, number][] = [[seat, -side], [seat, side], [0, -side], [0, side], [-end, 0], [end, 0], [-end, -side], [-end, side], [end, -side], [end, side]];
    if (wet) for (let r = 1; r < 4; r++) for (let i = 0; i < 16; i++) spots.push([Math.cos(i * 0.3927) * (end + r), Math.sin(i * 0.3927) * (side + r)]);
    for (const [f, s] of spots) {
      const [x, z] = v.forward(f, s), q = free(x, z);
      if (!q) continue;
      if (W.floor(x, z, v.y + 2.3).kind === 'water') water ??= q; else return q;
    }
    return water ?? free(v.x, v.z);
  }

  private makeSolid(v: Vehicle) {
    this.unsolid();
    if (v.def.kind === 'water' || v.flight?.wet) return;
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
    if (v.flight) this.pilot.done();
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
          if (far < v.def.r + Math.max(...v.def.off) + 1.7 && Math.abs(v.y - P.y) < 3) prompts.offer({ label: `Ride the ${v.def.name.toLowerCase()}`, dist: far, act: () => this.mount() });
        }
      } else this.drive(dt, input, v);
    }
    this.wash(dt);
    this.light();
    this.sounds();
  }

  private drive(dt: number, input: Input, v: Vehicle) {
    if (v.flight) { this.fly(dt, input, v); return; }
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

  /** The seaplane: other hands, another view. */
  private fly(dt: number, input: Input, v: Vehicle) {
    const P = this.player, o = this.hooks.steering(), q = this.pilot.read(dt, input, P, v, o);
    v.update(dt, q);
    P.x = v.x; P.z = v.z; P.y = v.y; P.vx = v.vx; P.vz = v.vz; P.vy = v.vy;
    P.grounded = false; P.swimming = false;
    P.eyeY = v.y + v.def.eye[1];
    this.pilot.follow(dt, P, v, o.calm);
    const b = v.takeBump();
    if (b > 0.12 && !v.flight!.wet) audio.play('bump', b); else if (b > 0.3) audio.play('bump', b * 0.6);
    if (v.edge && !this.edgeSaid) { this.edgeSaid = 12; this.hooks.say('Edge of the map. It turns back by itself.'); }
  }

  /** What a boat does to the water and what that sounds like, apart from the spray. */
  private wash(dt: number) {
    const v = this.riding ? this.current : null, H = v?.hull;
    if (!v || !H) { this.wake.update(dt); this.had = 0; return; }
    const d = v.def, s = Math.abs(v.speed), y = this.world.surface(v.x, v.z).y + 0.045, k = (this.stir += ((v.grounded ? Math.max(0, Math.min(1, (s - 1) / 13)) * (d.id === 'swan' ? 0.7 : 1) : 0.15) - this.stir) * (1 - Math.exp(-7 * dt))), [bx, bz] = v.forward((Math.min(...d.off) - d.r * 0.6) * (s > 0 && v.speed < 0 ? -1 : 1));
    this.wake.update(dt, bx, y, bz, Math.atan2(-v.vx, -v.vz) * (s > 2 ? 1 : 0) + (s > 2 ? 0 : v.yaw), d.r * (0.55 + 0.25 * k), s > 1 ? 0.12 + 0.88 * k : 0);
    if (H.slap > 0.08) {
      audio.play('splash', Math.min(0.5, 0.1 + H.slap * 0.6));
      for (let i = 0; i < 4 + H.slap * 16; i++) { const q = i % 2 ? 1 : -1, [px, pz] = v.forward(Math.max(...d.off) * (0.9 - Math.random()), q * d.r); this.fx.add(px, y + 0.1, pz, Math.cos(v.yaw) * q * (2 + 3 * H.slap) + v.vx * 0.6, 1 + Math.random() * 3.5 * H.slap, -Math.sin(v.yaw) * q * (2 + 3 * H.slap) + v.vz * 0.6, 0.5, 0.1 + 0.12 * Math.random(), 0xf6fbfd, 0.6, 0.3, 8); }
    }
    H.slap = 0;
    // The whip: a breath of air and a kick from behind.
    if (H.whip > this.had + 0.05) { audio.hiss(620, 0.12 + 0.16 * H.whip, 0.5 + 0.3 * H.whip, 0.6, 0, 0.03, 'bandpass', 1900); for (let i = 0; i < 14 * H.whip; i++) { const [px, pz] = v.forward(Math.min(...d.off) - 0.6, (Math.random() - 0.5) * d.r); this.fx.add(px, y + 0.15, pz, v.vx * 0.3 + (Math.random() - 0.5) * 3, 2 + Math.random() * 3, v.vz * 0.3 + (Math.random() - 0.5) * 3, 0.7, 0.2, 0xffffff, 0.4, 1.2, 6); } }
    this.had = H.whip;
  }

  /** Spray, dust and smoke. */
  private trail(dt: number, v: Vehicle) {
    this.spray += dt;
    const d = v.def, s = Math.abs(v.speed), fx = this.fx;
    if (this.spray < 0.03) return;
    this.spray = 0;
    const r = () => Math.random() - 0.5;
    if (v.hull) {
      const H = v.hull, y = this.world.surface(v.x, v.z).y + 0.05, big = Math.min(1, s / 15), lean = Math.min(1, Math.abs(H.w) / H.feel.turn) * Math.min(1, s / 9), out = H.w > 0 ? 1 : -1;
      if (!v.grounded || s < 1.5) return;
      for (const k of [1, -1]) {
        // The side that leans into the water throws up more of it, and most of all when the hull is loaded.
        const f = big * (0.45 + (k === out ? 1.1 * lean + 0.7 * H.load : -0.3 * lean)), n = f > 0.9 ? 3 : f > 0.4 ? 2 : 1, cx = Math.cos(v.yaw) * k, cz = -Math.sin(v.yaw) * k;
        if (s < 4 || f < 0.12) continue;
        for (let i = 0; i < n; i++) {
          const [px, pz] = v.forward(Math.max(...d.off) * (0.55 - Math.random() * 1.1), k * d.r * 0.85), o = 1.6 + 3.4 * f * Math.random();
          fx.add(px, y + 0.1, pz, cx * o + v.vx * 0.5, 0.8 + 2.4 * f * Math.random(), cz * o + v.vz * 0.5, 0.35 + 0.35 * f, 0.07 + 0.09 * Math.random() * f, 0xf6fbfd, 0.7, 0.05, 8);
        }
        fx.add(...v.forward(r() * 1.2, k * d.r * 0.9).reduce((q, p, i) => (i ? [q[0], y + 0.12, p] : [p, 0, 0]), [0, 0, 0]) as [number, number, number], cx * 1.6 + v.vx * 0.55, 0.5 + 0.9 * f, cz * 1.6 + v.vz * 0.55, 0.5 + 0.3 * f, 0.26 + 0.3 * f, 0xf4fafc, 0.12 + 0.2 * f, 1.3, 2.5);
      }
      // Behind a jet or an outboard at speed: a low plume, higher while it whips out of a turn.
      const p = big * (d.id === 'jetski' ? 1 : 0.45) + H.whip * 0.9;
      if (s > 7 && p > 0.3) { const [bx, bz] = v.forward(Math.min(...d.off) - d.r * 0.7, r() * d.r * 0.5); fx.add(bx, y + 0.1, bz, v.vx * 0.35 + r() * 1.4, 1.6 + 2.2 * p, v.vz * 0.35 + r() * 1.4, 0.45, 0.08 + 0.1 * p, 0xf6fbfd, 0.2 + 0.2 * p, 0.7, 8); }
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
      const [x, z] = v.forward(L[0]), dip = v.def.kind === 'air' ? -0.42 : v.flight && !v.grounded ? Math.sin(v.pitch) - 0.12 : -0.055 + Math.sin(v.pitch), s = Math.sin(v.yaw), c = Math.cos(v.yaw), n = Math.hypot(1, dip);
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
    const H = v?.hull; // boats have no gears
    audio.loop('engine', kind === 'engine' ? 0.10 + 0.10 * t : 0, H ? (v!.def.id === 'jetski' ? 1.05 : 0.75) + H.rev * 1.25 : 0.8 + s * 2.4 - Math.floor(s * 3.2) * 0.45 + t * 0.2);
    audio.loop('motor', kind === 'motor' ? 0.02 + 0.10 * Math.max(t * 0.6, s) : 0, 0.5 + s * 2.2);
    audio.loop('jet', kind === 'jet' && !v!.grounded ? 0.07 + 0.15 * t : 0, 0.75 + 0.5 * t);
    audio.loop('rotor', kind === 'rotor' ? 0.20 + 0.10 * t : 0, 0.9 + 0.2 * t);
    audio.loop('hover', kind === 'hover' ? 0.10 + 0.14 * t : 0, 0.75 + 0.5 * t);
    audio.loop('hum', kind === 'hum' ? 0.35 + 0.35 * t : 0, 0.8 + 0.7 * s);
    this.pilot.sounds(v?.flight ? v : null);
    if (!v?.flight) audio.loop('water', v?.def.kind === 'water' ? (v.grounded ? 0.03 + 0.2 * s + 0.14 * (H?.load ?? 0) : 0.03) : this.player.swimming ? 0.03 : 0, 0.8 + 0.4 * s);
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
