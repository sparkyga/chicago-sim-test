import * as THREE from 'three';
import { View } from '../anim/view';
import { sunAt } from '../core/sun';
import type { Game } from '../game/game';
import { RADIUS } from '../player/player';
import { LAT, LON } from '../render/atmosphere';
import { U } from '../render/materials';
import { C } from '../world/classes';
import type { Band, Draw, Scene } from './animals/band';
import { coyote, HAUNTS, roams, RULES, type Weather } from './animals/census';
import { Gulls } from './animals/flock';
import { Dogs, type Owner } from './animals/dogs';
import { BEAST, WILDLIFE, type KindId } from './animals/kinds';
import { Land } from './animals/land';
import { allBeasts, allBirds } from './animals/looks';
import { clamp, dice, lie, type Bird, type Critter, type Foothold } from './animals/moves';
import { Geese } from './animals/pond';
import { OPEN, Shades, Troupe } from './animals/skin';
import { Voices } from './animals/voices';
import { cold } from './street/cold';

/** Pigeons, gulls, geese, ducks, squirrels, rabbits, rats, a coyote: the animals that live in the city by themselves. */
export function animals(g: Game) { new Fauna(g); }

/** A square of the city that has been looked at: how lucky it was, how well it suits, and who lives there. */
interface Plot { luck: number; fit: number; bands: Band[]; empty: boolean; x: number; z: number; rule: number; /** A well-known spot in it, and how far they may be off it. */ at: [number, number, number] | null; /** When to try again after nobody could come in unseen. */ next: number }
/** Metres within which everything solid has to stand before animals are placed. Gulls come from farther away, but over the water. */
const AWAIT = 200;

export class Fauna implements Draw {
  readonly bands: Band[] = [];
  /** Animals that belong to a quest. Whoever puts them here moves them; they are drawn at every setting of life. */
  readonly guests: { draw(d: Draw, land: Land): void }[] = [];
  readonly land: Land;
  readonly voices: Voices;
  /** Dogs on a leash, with the people on the sidewalks. */ readonly dogs: Dogs; private folk: Scene['folk'] = [];
  readonly fowl: Troupe; readonly beasts: Troupe; readonly shades = new Shades(170);
  readonly root = new THREE.Group();
  weather: Weather = { sun: 45, month: 6, rain: 0, snow: 0, wind: 2, night: false, winter: false };
  private plots = new Map<string, Plot>();
  private todo: [number, number, number][] = [];
  private scene: Scene;
  /** A new place or a new hour: everybody leaves, and others are there at once. */
  private fresh = true; private arriving = false;
  private level = -1;
  private last: [number, number] = [1e9, 1e9]; private stamp = 0;
  private clock = 0; private tick = 0; private gaze = 0; private eyed = new Map<string, number>();
  /** Seconds until the next kind may be announced, so that two never come at once. */
  private hush = 0;
  private night = 0; private prowl = 6;
  private zoom = 1; private walks = false;
  /** Milliseconds spent in the last update. */
  ms = 0;

  constructor(readonly g: Game) {
    this.land = new Land(g);
    this.voices = new Voices(g); this.dogs = new Dogs(this.land); this.dogs.palm = (p, i, o) => { const W = this.land.g.street?.walkers; if (W) W.people.hand(p, i, o); };
    this.fowl = new Troupe('fowl', allBirds(), 24, 150);
    this.beasts = new Troupe('beast', allBeasts(), 10, 44);
    this.root.name = 'animals';
    this.root.add(this.fowl.root, this.beasts.root, this.shades.mesh, this.dogs.leads.mesh);
    g.stage.scene.add(this.root, this.land.carts.mesh);
    this.scene = { land: this.land, voices: this.voices, dt: 0, now: 0, x: 0, y: 0, z: 0, vx: 0, vz: 0, v: 0, still: 0, rides: false, r: 0, cars: [], folk: [], sun: 45, rain: 0, snow: 0, wind: [0, 0], night: false, cold: false, splash: (x, y, z, k) => { g.fx.foam.add(x, y + 0.03, z, k * 0.6, 1.6, k * 0.9, 0.5); g.fx.burst(x, y + 0.05, z, Math.round(5 + k * 8), 1.2, { life: 0.5, size: 0.07, color: 0xe8f4f6, up: 1.8, alpha: 0.7 }); } };
    g.each.push((dt) => this.update(dt));
    g.onEmote.push((id) => { if (id === 'clap') this.startle(); });
    // When the city wants a gull to call, one that can be seen does it.
    g.ambience.caller = () => { let at: { x: number; z: number } | null = null; for (const b of this.bands) if (b instanceof Gulls) at ??= b.call(g.player.x, g.player.z); return at; };
    Object.assign(g, { animals: this }); // for tests and the console
  }

  /** Phones keep fewer of them, and closer. */
  private get few() { return this.g.input.touch || this.g.world.lite; }
  get count() { let n = 0; for (const b of this.bands) n += b.seen().length; return n; }

  /** The nearest member of a kind, wherever it is. */
  find(kind: string, x = this.g.player.x, z = this.g.player.z) { let best: { x: number; y: number; z: number } | null = null, bd = 1e9; for (const b of this.bands) if (b.kind === kind) for (const q of b.seen()) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = q; } } return best; }

  clear() { this.dogs.clear(); this.bands.length = 0; this.plots.clear(); this.todo.length = 0; }

  update(dt: number) {
    const { g, scene: s } = this, P = g.player, t0 = performance.now(), life = g.settings.life, here = g.sites.ready(P.x, P.z, AWAIT);
    this.root.visible = life > 0 || this.dogs.all.length + this.guests.length > 0;
    // The carts in the alleys belong to the city, not to the animals.
    if (g.settled) this.land.survey(P.x, P.z, this.fresh || (this.arriving && here) ? 1e5 : 700);
    if (g.settled && here) this.land.carts.update(P.x, P.z, this.few ? 90 : 150, this.fresh || this.arriving ? 4 : 0.4);
    if (!life) { // nobody is about but a dog that belongs to somebody
      if (this.level) this.clear(); this.level = 0;
      if (this.dogs.all.length + this.guests.length) { this.see(dt); this.dogs.update(s, none, 0, () => null); this.tick++; this.draw(); }
      this.ms = performance.now() - t0; return;
    }
    if (!g.settled) { this.fresh = true; return; }
    if (life !== this.level || Math.hypot(P.x - this.last[0], P.z - this.last[1]) > 70) { if (life !== this.level || this.last[0] < 1e8) this.fresh = true; this.level = life; }
    this.last = [P.x, P.z];
    this.look(dt);
    if (this.fresh) { this.clear(); this.prowl = 3 + Math.random() * 8; this.arriving = true; }
    this.fresh = false;
    // Whoever arrives finds everybody there. That waits for the places made by hand: afterwards nobody new may come in sight, and the well known places would stay empty.
    if (here || !this.arriving) this.settle();

    this.see(dt); const S = this.land.g.street;
    this.voices.tick(dt);
    if (dt > 0) {
      this.tick++;
      for (let i = this.bands.length - 1; i >= 0; i--) {
        const b = this.bands[i], d = Math.hypot(b.x - P.x, b.z - P.z);
        b.age += dt;
        // From far away nobody notices that they move in steps.
        const lag = d > 95 && !b.flying ? 3 : 1;
        if ((this.tick + i) % lag === 0) { s.dt = Math.min(0.1, dt * lag); b.update(s); }
        if (b.gone) this.bands.splice(i, 1);
      }
      s.dt = dt;
      this.dogs.update(s, S?.walkers?.all ?? none, this.few ? 3 : 7, (x, z, r) => this.quarry(x, z, r));
      this.crowd(dt);
      if ((this.gaze -= dt) < 0) { this.gaze = 0.2; this.spot(0.2); }
    }
    this.draw();
    this.ms = performance.now() - t0;
  }

  /** What everybody can see: the player, cars, people. */
  private see(dt: number) {
    const { g, scene: s } = this, P = g.player;
    const v = g.garage.riding ? g.garage.def! : null, w = this.weather, S = this.land.g.street, car = g.garage.current;
    s.dt = dt; s.now += dt;
    s.x = P.x; s.y = P.y; s.z = P.z; s.vx = P.vx; s.vz = P.vz; s.v = Math.hypot(P.vx, P.vz);
    s.still = s.v < 0.5 ? s.still + dt : Math.max(0, s.still - dt * 4);
    s.rides = !!v && (v.kind !== 'pack' || s.v > 6); s.r = v && v.kind !== 'pack' ? v.r : 0; if (v && car && v.kind !== 'pack') s.y = car.y;
    s.cars = S?.traffic?.cars ?? none; s.folk = this.crew(S?.walkers?.all ?? none);
    s.sun = w.sun; s.rain = w.rain; s.snow = w.snow; s.wind = g.stage.conditions.wind; s.night = w.night; s.cold = w.winter;
  }

  /** The hour and the weather, once a second. A jump of the clock means a new cast. */
  private look(dt: number) {
    if ((this.clock -= dt) > 0 && !this.fresh) return;
    this.clock = 1;
    const { g, weather: w } = this, c = g.stage.conditions, t = c.time.getTime();
    if (Math.abs(t - this.stamp) > 1200000) this.fresh = true;
    this.stamp = t;
    // How busy the sidewalks are is known a little after the start. Until then the pigeons only guess.
    if (!this.walks && this.land.g.street?.net) { this.walks = true; for (const [k, p] of this.plots) if (RULES[p.rule].kind === 'pigeon' && !p.bands.length) this.plots.delete(k); }
    w.sun = (sunAt(c.time, LAT, LON).elevation * 180) / Math.PI;
    w.month = c.time.getUTCMonth() + 1 + (c.time.getUTCDate() - 1) / 31;
    w.rain = c.rain; w.snow = c.snow; w.wind = Math.hypot(...c.wind);
    w.night = w.sun < -5; w.winter = c.snowCover > 0.25 || w.month >= 12 || w.month < 3 || (cold(g) && (w.month > 11 || w.month < 4));
  }

  /** Go through the squares around the player: look at new ones, forget those left behind, and see who comes and goes with the hour. */
  private settle() {
    const { g, land, weather: w, plots, todo } = this, P = g.player, near = this.few ? 0.66 : 1, share = this.level === 2 ? 1.5 : 1, more = (this.level === 2 ? 1.2 : 1) * (this.few ? 0.75 : 1), epoch = Math.floor(this.stamp / 21600000);
    if (!todo.length) {
      for (const [k, p] of plots) if (Math.hypot(p.x - P.x, p.z - P.z) > RULES[p.rule].reach * near + RULES[p.rule].cell * 1.3 && p.bands.every((b) => Math.hypot(b.x - P.x, b.z - P.z) > RULES[p.rule].reach * near)) { plots.delete(k); for (const b of p.bands) { const i = this.bands.indexOf(b); if (i >= 0) this.bands.splice(i, 1); } }
      RULES.forEach((r, n) => { const R = r.reach * near, c = r.cell; for (let i = Math.floor((P.x - R) / c); i <= Math.floor((P.x + R) / c); i++) for (let j = Math.floor((P.z - R) / c); j <= Math.floor((P.z + R) / c); j++) if (Math.hypot((i + 0.5) * c - P.x, (j + 0.5) * c - P.z) < R) todo.push([n, i, j]); });
      todo.sort((a, b) => far(a, P) - far(b, P));
    }
    // Everybody at once after a jump, spread over a few frames; later one look at a time.
    const t0 = performance.now(), now = this.arriving;
    for (let turn = now ? 1e9 : 3; turn > 0 && todo.length; turn--) {
      if (performance.now() - t0 > (now ? 6 : 0.6)) break;
      const [n, i, j] = todo.shift()!, r = RULES[n], c = r.cell, k = `${n}:${i}:${j}`, x = i * c, z = j * c;
      let p = plots.get(k);
      if (!p) {
        if (!g.world.isReady(x + c / 2, z + c / 2, c * 0.75) || !g.sites.ready(P.x, P.z, AWAIT)) continue;
        const d = dice(Math.imul(i * 7919 + j, 2654435761) ^ Math.imul(n + 1, 40503) ^ Math.imul(epoch, 97)), luck = d(), at = HAUNTS.find(([q, a, b]) => q === r.kind && a >= x && a < x + c && b >= z && b < z + c);
        plots.set(k, (p = { luck: at ? 0 : luck, fit: at ? 1 : r.fit(land, x, z, c, d), bands: [], empty: false, x: x + c / 2, z: z + c / 2, rule: n, at: at ? [at[1], at[2], at[3] ?? 11] : null, next: 0 }));
      }
      const want = p.luck < Math.min(0.97, p.fit * share) * r.when(w);
      if (p.bands.length) { p.bands = p.bands.filter((b) => !b.gone); if (!want) for (const b of p.bands) if (!b.leaving) b.leave(this.scene); } else if (want && !p.empty && this.scene.now >= p.next && this.count < (this.few ? 46 : this.level === 2 ? 90 : 75)) {
        // Somebody new, but not out of thin air.
        const d = dice(Math.floor(Math.random() * 1e9)), there = p.at ? r.home(land, p.at[0] - p.at[2], p.at[1] - p.at[2], p.at[2] * 2, d, w, more) : [], b = there.length ? there : r.home(land, x, z, c, d, w, more);
        if (!b.length) p.empty = true; else if (now || b.every((q) => Math.hypot(q.x - P.x, q.z - P.z) > r.reach * near * 0.72 || q.seen().every((o) => land.unseen(o.x, o.y, o.z, 0.3)))) { p.bands = b; this.bands.push(...b); if (now) for (const q of b) q.age = 9; } else p.next = this.scene.now + 5 + Math.random() * 6;
      }
    }
    if (!todo.length) this.arriving = false;
    // Rarely, at night or in the first light: a coyote.
    if (w.sun < -3 && (this.prowl -= this.scene.dt) < 0) {
      this.prowl = 25;
      const day = Math.floor(this.stamp / 86400000);
      if (!roams(P.x, P.z) || this.bands.some((b) => b.kind === 'coyote') || this.night === day) return;
      if (Math.random() < 0.13 * share) { const b = coyote(land, P.x, P.z, Math.random); if (b) { this.bands.push(b); this.night = day; } }
    }
  }

  /** Everybody on foot, dogs included, for those who keep out of their way. */
  private crew(all: readonly Owner[]) { const D = this.dogs.all, o = this.folk; o.length = 0; for (const w of all) o.push(w); for (const d of D) o.push({ p: d.c, vx: d.vx, vz: d.vz }); return o; }
  /** The nearest squirrel, rabbit or bird on the ground that a dog would like to look into. */
  private quarry(x: number, z: number, r: number) { let best: { x: number; z: number } | null = null; for (const b of this.bands) { if (b.flying || Math.abs(b.x - x) > r + 9 || Math.abs(b.z - z) > r + 9) continue; for (const q of b.seen()) { const d = Math.hypot(q.x - x, q.z - z); if (d < r && Math.abs(q.y - this.g.player.y) < 1.5) { r = d; best = q; } } } return best; }

  private startle() { const P = this.g.player; this.scene.v = 0; for (const b of this.bands) b.startle(this.scene, P.x, P.z); }

  /** Geese do not step aside for anybody on foot. */
  private crowd(dt: number) {
    const { g } = this, P = g.player;
    if (g.act || !g.garage.walking) return;
    for (const b of this.bands) {
      if (!(b instanceof Geese) || Math.abs(b.x - P.x) > 14 || Math.abs(b.z - P.z) > 14) continue;
      const s = b.push(P.x, P.y, P.z, RADIUS, dt);
      if (!s) continue;
      const l = Math.hypot(...s) || 1, nx = s[0] / l, nz = s[1] / l, v = P.vx * nx + P.vz * nz;
      P.x += s[0]; P.z += s[1];
      if (v < 0) { P.vx -= v * nx; P.vz -= v * nz; }
    }
  }

  /** The first good look at each kind counts: close enough, in the picture, and nothing in between. */
  private spot(dt: number) {
    const { g } = this, S = g.store.data.counts, cam = g.stage.camera, p = cam.position;
    if ((this.hush -= dt) > 0 || g.tutorial.running || !g.input.active) return;
    const cy = Math.cos(cam.rotation.y), sy = Math.sin(cam.rotation.y), cp = Math.cos(cam.rotation.x), sp = Math.sin(cam.rotation.x), ty = Math.tan((cam.fov * Math.PI) / 360), tx = ty * cam.aspect, zoom = Math.min(3, 0.727 / ty);
    for (const k of WILDLIFE) {
      if (S[`seen:${k.id}`]) continue;
      let ok = false;
      for (const b of this.bands) {
        if (ok || b.kind !== k.id || Math.hypot(b.x - p.x, b.z - p.z) > k.sight * zoom + 45) continue;
        for (const q of b.seen()) {
          const dx = q.x - p.x, dy = q.y + 0.1 - p.y, dz = q.z - p.z, d = Math.hypot(dx, dy, dz);
          if (d > k.sight * zoom) continue;
          const right = dx * cy - dz * sy, f = -dx * sy - dz * cy, ahead = f * cp + dy * sp, up = dy * cp - f * sp;
          if (ahead < 0.2 || Math.abs(right / ahead) > tx * 0.88 || Math.abs(up / ahead) > ty * 0.88 || !this.land.sees(p.x, p.y, p.z, q.x, q.y + 0.1, q.z)) continue;
          ok = true; break;
        }
      }
      const t = ok ? (this.eyed.get(k.id) ?? 0) + dt : 0;
      this.eyed.set(k.id, t);
      if (t < 0.7) continue;
      S[`seen:${k.id}`] = 1;
      g.store.touch();
      g.progress.gain(k.xp, `Spotted: ${k.name}`);
      this.hush = 9;
      return;
    }
  }

  // ----------------------------------------------------------------- drawing --
  private draw() {
    const { fowl, beasts, shades } = this;
    this.view.look(this.g.stage.camera); this.zoom = this.view.zoom;
    fowl.begin(); beasts.begin(); shades.begin(); this.posed = 0;
    for (const b of this.bands) { this.swell = Math.min(1, b.age / 1.5); b.draw(this, this.land); }
    this.swell = 1; for (const q of this.guests) q.draw(this, this.land); this.dogs.draw(this, this.g.stage.camera.position);
    fowl.end(); beasts.end(); shades.end();
  }
  /** Newcomers do not pop up at full size. */
  private swell = 1;
  /** How much of it shows at the edge of its range, whether it is close enough for the fine shape, and how far it is from the eye. */
  private size(kind: KindId, x: number, y: number, z: number, fine: number): [number, boolean, number] {
    const c = this.g.stage.camera.position, d = Math.hypot(x - c.x, y - c.y, z - c.z), P = this.g.player, r = REACH[kind]! * (this.few ? 0.66 : 1), k = clamp((r * 1.12 - Math.hypot(x - P.x, y - P.y, z - P.z)) / (r * 0.14), 0, 1) * this.swell;
    return [k, d < fine * this.zoom, d];
  }
  /** Is it time to work out its bones again? Only so many in one frame: whoever is not close by waits for the next one. */
  private due(q: Bird | Critter, tall: number, quick: boolean) {
    const n = this.view.every(q.x, q.y, q.z, tall, quick, this.few), first = q.stale > 90;
    if (++q.stale < n || (n > 1 && !first && this.posed >= (this.few ? 8 : 16))) return false;
    q.stale = first ? -(this.turn++ % 4) : 0; this.posed++; return true; // those who came together do not stay together
  }
  private turn = 0; private posed = 0;
  private readonly view = new View();
  private foothold: Foothold = (_q, x, z, y) => this.land.ground(x, z, y);
  /** The place below somebody in the air. */
  private under = { x: 0, z: 0, lie: lie() };
  bird(b: Bird, kind: KindId, ground: number, sun: number) {
    const k = b.k, [grow, fine, d] = this.size(kind, b.x, b.y, b.z, clamp(k.tall * b.size * 52, 5.5, 30));
    if (grow < 0.03) return;
    const p = b.p;
    if (this.due(b, k.tall, b.air > 0)) b.pose(fine && d < 14 * this.zoom ? this.foothold : null);
    this.fowl.put(p, b.body.P, fine, grow);
    // Whoever swims leaves a wedge of ripples behind.
    if (b.afloat && b.pace > 0.12 && d < 34 * this.zoom && (b.trail += b.pace * this.scene.dt) > 0.10 + k.long * 0.5) { b.trail = 0; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), o = k.long * b.size, y = b.y + b.low + 0.012; for (const q of [-1, 1]) this.g.fx.foam.add(b.x + s * o * 0.5 + c * q * k.wide * 1.1, y, b.z + c * o * 0.5 - s * q * k.wide * 1.1, 0.05 + o * 0.16, 1.5 + o * 2, 0.10 + 0.22 * b.pace, 0.16 + 0.16 * Math.min(1, b.pace)); }
    if (ground < -90 || d > 70) return;
    const high = b.y + b.low - ground, open = p[OPEN], w = k.span * b.size;
    if (high < 0.4) { this.land.foot(b, ground); this.shades.put(b.x, ground, b.z, b.yaw, b.lie, k.long * b.size, k.wide * b.size * (1 - open) + w * 0.7 * open, k.tall * b.size + high, sun, grow); return; }
    if (!sun || high > 16) return;
    // From higher up it falls a little way off, and paler.
    const L = U.uSunDir.value, l = high / Math.max(L.y, 0.32), x = b.x - L.x * l, z = b.z - L.z * l, s = this.g.world.surface(x, z), o = this.under;
    if (s.water || s.cls === C.BUILDING || Math.abs(s.y - ground) > 0.6) return;
    o.x = x; o.z = z; o.lie.age = -1;
    this.shades.put(x, this.land.foot(o, s.y), z, b.yaw, o.lie, k.long * b.size * 0.8, w * 0.8, 0.02, 0, grow * (1 - high / 16) * 1.2);
  }
  beast(c: Critter, kind: KindId, ground: number, sun: number) {
    const k = c.k, [grow, fine, d] = this.size(kind, c.x, c.y, c.z, kind === 'coyote' ? 75 : Math.max(0.16, k.tall) * c.size * 80); // its eyes are all one sees of a coyote
    if (grow < 0.03) return;
    const p = c.p, was = c.size * c.shown;
    if (this.due(c, k.tall, c.pace > 2)) c.pose(fine && d < 40 * this.zoom ? this.foothold : null);
    p[7] -= BEAST; this.beasts.put(p, c.body.P, fine, grow * c.shown); p[7] += BEAST;
    if (ground > -90 && d < 70) this.shades.put(c.x, ground, c.z, c.yaw, c.lie, k.long * was, k.wide * was, k.tall * was, sun, grow);
  }
}
const REACH = Object.fromEntries([...RULES.map((r) => [r.kind, r.reach]), ...['coyote', 'labrador', 'shepherd', 'beagle', 'terrier'].map((k) => [k, 150])]) as Partial<Record<KindId, number>>;
const none: never[] = [];
const far = ([n, i, j]: [number, number, number], P: { x: number; z: number }) => { const c = RULES[n].cell; return Math.hypot((i + 0.5) * c - P.x, (j + 0.5) * c - P.z); };
