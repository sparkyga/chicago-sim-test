import * as THREE from 'three';
import type { V3 } from '../../anim/rig';
import { WEAR, type Person } from '../../render/people';
import { C } from '../../world/classes';
import type { Draw, Scene } from './band';
import { BREEDS, type Breed } from './breeds';
import { FRAMES, LOOKS } from './kinds';
import type { Land } from './land';
import { DRESS, HIPS } from './skin';
import { clamp, Critter, dice, gain, heading, smooth, turnBy } from './moves';

/** Somebody on foot, as the street keeps them. */
export interface Owner { /** How much longer than it is the leash would have to be, metres: they wait then. */ tug?: number; /** Seconds for which they stand and give it time: it has found something. */ heed?: number; p: Person; vx: number; vz: number; /** Their size, before the distance makes them smaller. */ scale?: number; /** Somebody who walks at their left. */ mate?: Person | null; /** On an errand: through a door, on a bench, at the bus stop. */ way?: number[] | null; /** Seconds before a red light, and what comes after the next corner, -1 while that is far. */ wait?: number; next?: number }
/** What a dog has in mind. heel: beside its person. ahead: pulls. sniff: stays with a smell until the leash calls. read: goes to a tree, a hydrant or a lamp and reads what others have left there, and its person waits. wait: its person stands. greet: goes to see the player. shy: behind its person. */
type Mind = 'heel' | 'ahead' | 'sniff' | 'read' | 'wait' | 'greet' | 'shy';

export interface Dog {
  who: Owner; c: Critter; kind: Breed;
  /** The hand that holds the leash: 0 right, 1 left, and the side the dog walks on: 1 right, -1 left. */ hand: 0 | 1; side: 1 | -1;
  /** Length of the leash, and how much of it is out. */ long: number; out: number; taut: number;
  /** Where it draws the hand of its person, as they see it: ahead and to the right. */ px: number; pz: number;
  mind: Mind; left: number; v: number; vx: number; vz: number;
  /** Its person's speed, smoothed, and seconds they have been standing. */ pace: number; stood: number;
  /** Something worth going to. */ at: { x: number; z: number } | null;
  /** Seconds it looks back at its person, and until it does so again. */ back: number; next: number;
  /** Seconds until it wants to read again, how long it has been at it, and the last few places. */ nose: number; reads: number; had: { x: number; z: number }[]; /** Caught behind something: seconds since then, and round which side of it, 1 or -1, for how long. */ caught: number; round: number; rounds: number;
  way: number; sun: number; shine: number; barked: number; prey: number; /** The coat it has at home: see `dress` in shader.ts. None for most big dogs. */ coat: number;
  /** Belongs to somebody who always stands in the same place: their name, when they were last seen, and their hand. */ post?: { id: string; at: number; palm: (out: THREE.Vector3) => void };
}

const ROAD = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
/** Who has a coat: the short-haired and the small ones first. */
const WARM: Record<Breed, number> = { labrador: 0.15, shepherd: 0.04, beagle: 0.55, terrier: 0.7 };
const level0 = (a: number, b: number) => Math.abs(a - b) < 1;
/** Dogs on a leash. Each belongs to one of the people on the sidewalk and is there as long as they are. */
export class Dogs {
  readonly all: Dog[] = [];
  readonly leads = new Leads(8);
  private known = new WeakSet<object>();
  /** Where a hand is, in the world. */ palm: (p: Person, i: 0 | 1, out: THREE.Vector3) => void = (p, _i, o) => o.set(p.x, p.y + 0.85 * p.scale, p.z);
  constructor(private land: Land) {}

  clear() { for (const d of this.all) if (!d.post) this.free(d); this.all.splice(0, this.all.length, ...this.all.filter((d) => d.post)); this.known = new WeakSet(); }
  private free(d: Dog) { d.who.p.look = null; if (!d.post) d.who.p.led = null; }
  private now = 0;
  /** The dog of somebody who stands in one place and has a pose of their own. Call it as long as they are there. */
  post(id: string, p: Person, kind: Breed, look: number, side: 1 | -1, palm: (out: THREE.Vector3) => void) {
    let d = this.all.find((q) => q.post?.id === id);
    if (!d) { this.all.push((d = this.join({ p, vx: 0, vz: 0 }, kind, look, side))); d.stood = 20; d.mind = 'wait'; }
    d.who.p = p; d.post = { id, at: this.now, palm };
  }

  /** `most`: no more dogs than this. `prey`: the closest squirrel or bird to a place, if one is near. */
  update(s: Scene, folk: readonly Owner[], most: number, prey: (x: number, z: number, r: number) => { x: number; z: number } | null) {
    this.now = s.now; let n = 0; for (const d of this.all) if (!d.post) n++;
    for (const f of folk) if (!this.known.has(f)) { this.known.add(f); if (n < most && !f.way && !(f.p.folk.wear & (WEAR.bag | WEAR.tray)) && (f.p.phase * 13.713) % 1 < (this.land.cls(f.p.x, f.p.z) === C.PATH ? 0.4 : 0.2)) { this.all.push(this.join(f)); n++; } } // more of them in the parks
    for (let i = this.all.length - 1; i >= 0; i--) if (this.all[i].post ? s.now - this.all[i].post!.at > 0.5 : !folk.includes(this.all[i].who)) { this.free(this.all[i]); this.all.splice(i, 1); }
    for (const d of this.all) this.step(d, s, prey);
  }

  private join(who: Owner, is?: Breed, as?: number, at?: 1 | -1): Dog {
    const rnd = dice(Math.floor(who.p.phase * 1e9)), kinds = Object.keys(BREEDS) as Breed[], kind = is ?? kinds[Math.floor(rnd() * kinds.length)], look = LOOKS[kind] + (as ?? Math.floor(rnd() * BREEDS[kind].length)), c = new Critter(FRAMES[kind], look, 0.93 + 0.14 * rnd()), side = at ?? (!who.mate && rnd() < 0.7 ? -1 : 1), p = who.p; // on the free side of two who walk together
    const d: Dog = { who, c, kind, hand: side < 0 ? 1 : 0, side, long: 1.55 + 0.5 * rnd(), out: 1, taut: 0, px: 0, pz: 0, mind: 'heel', left: 2 + 6 * rnd(), v: 0, vx: 0, vz: 0, pace: Math.hypot(who.vx, who.vz), stood: 0, at: null, back: 0, next: 3 + 6 * rnd(), nose: 2 + 8 * rnd(), reads: 0, had: [], caught: 0, round: 1, rounds: 0, way: rnd() * 9, coat: rnd() < WARM[kind] ? 1 + Math.floor(rnd() * 4) : 0, sun: 1, shine: 0, barked: 6, prey: rnd() };
    c.p[HIPS] = c.body.k.hip[1]; const [x, z] = this.beside(d, 0.3, 0.5); c.put(x, this.land.ground(x, z, p.y), z, p.yaw);
    if (!is) p.led = this.holding(d);
    return d;
  }
  /** A place ahead of a dog's person and to its side of them. */
  private beside(d: Dog, ahead: number, aside: number): [number, number] { const p = d.who.p, c = Math.cos(p.yaw), n = Math.sin(p.yaw), r = d.side * aside; return [p.x - n * ahead + c * r, p.z - c * ahead - n * r]; }

  /** Whoever has a dog walks and stands like anybody else, but one hand holds the leash and is drawn after the dog when that pulls. Somebody who waves with that hand waves. */
  private holding(d: Dog) {
    const p = d.who.p, i = d.hand, z = i ? -0.24 : 0.24, o: V3 = [0, 0, 0];
    return { hand: i, at: (own: V3) => { if (p.mode === 'wave' && i === 0) return null; o[0] = 0.15 + 0.2 * d.px + 0.25 * (own[0] - 0.05); o[1] = 0.95 - 0.05 * d.taut; o[2] = z + 0.12 * d.pz; return o; } };
  }

  private step(d: Dog, s: Scene, prey: (x: number, z: number, r: number) => { x: number; z: number } | null) {
    const { c, who } = d, p = who.p, dt = s.dt, T = c.k.tall, now = s.now + d.way * 10; if (!(dt > 0)) return;
    d.pace += (Math.hypot(who.vx, who.vz) - d.pace) * gain(6, dt); d.stood = d.pace < 0.2 ? d.stood + dt : 0; d.barked -= dt; d.left -= dt; c.p[DRESS] = !d.coat ? 0 : s.rain > 0.15 ? 5 : s.cold ? d.coat : 0;
    if (c.body.down > 0.3 && c.mood === 'stand') who.heed = 0.3; // nobody drags a dog that is getting up
    const dx = c.x - p.x, dz = c.z - p.z, D = Math.hypot(dx, dz) || 1e-3, ux = s.x - c.x, uz = s.z - c.z, U = Math.hypot(ux, uz) || 1e-3, level = Math.abs(s.y - c.y) < 1.6;
    // ---- what it has in mind
    const threat = level && (s.v > 5.5 || s.rides) && U < 6 && s.v > 2.5, friend = level && !threat && U < 4.5 && s.v < 2.2;
    if (threat) { d.mind = 'shy'; d.left = 1.6; if (d.barked < 0 && Math.random() < 0.5) this.bark(d, s); } else if (d.mind === 'shy' && d.left > 0) { /* a moment longer */ } else if (friend && s.still > 1.2 && U - d.long < 1.6 && d.mind !== 'greet' && d.left < 3) { d.mind = 'greet'; d.left = 5 + Math.random() * 5; } else if (d.mind === 'greet' && (!friend || d.left < 0)) { d.mind = 'heel'; d.left = 5 + Math.random() * 6; } else if (d.mind === 'read') { if (d.left < 0 || !d.at || D > d.long * 1.15 || !this.may(who)) this.done(d); } else if (d.stood > 0.7 && d.mind !== 'greet') d.mind = 'wait'; else if (d.mind === 'wait' && !d.stood) { d.mind = 'ahead'; d.left = 1.5 + Math.random() * 3; } else if (d.left < 0) {
      const r = Math.random(); d.at = null;
      if (r < 0.5) { d.mind = 'heel'; d.left = 6 + Math.random() * 9; } else if (r < 0.75) { d.mind = 'ahead'; d.left = 3 + Math.random() * 5; } else if (D < d.long * 0.7) { d.mind = 'sniff'; d.left = 2 + Math.random() * 2.5; } else d.left = 1;
    }
    if (d.mind !== 'read' && d.reads) { d.reads = 0; d.at = null; d.nose = 8 + 15 * Math.random(); } // something came between
    d.nose -= dt; if (d.nose < 0 && (d.mind === 'heel' || d.mind === 'ahead' || d.mind === 'sniff') && !d.post) {
      const q = d.pace > 0.6 && this.may(who) ? this.found(d) : null; if (q) { d.mind = 'read'; d.at = q; d.left = 6; d.reads = 0; d.had.push(q); if (d.had.length > 4) d.had.shift(); } else d.nose = 0.5;
    }
    if (d.mind === 'sniff' && D > d.long * 0.97) { d.mind = 'heel'; d.left = 3 + Math.random() * 5; }
    // A squirrel. Or a pigeon.
    if ((d.prey -= dt) < 0) { d.prey = 0.8; const q = d.mind === 'heel' || d.mind === 'ahead' || d.mind === 'wait' ? prey(c.x, c.z, 7) : null; if (q && Math.random() < 0.35) { d.at = q; d.mind = 'ahead'; d.left = 2.5 + Math.random() * 2; if (d.barked < 0 && Math.random() < 0.3) this.bark(d, s); } }
    // ---- where that leads
    let tx = c.x, tz = c.z, follow = 1, face: number | null = null;
    if (d.mind === 'heel') [tx, tz] = this.beside(d, 0.25 + 0.25 * Math.sin(now * 0.31), 0.46 + 0.08 * Math.sin(now * 0.43));
    else if (d.mind === 'ahead') { if (d.at) { const ax = d.at.x - p.x, az = d.at.z - p.z, a = Math.hypot(ax, az) || 1, l = Math.min(d.long * 1.02, a - 0.6); tx = p.x + (ax / a) * l; tz = p.z + (az / a) * l; if (a > 9) d.at = null; } else [tx, tz] = this.beside(d, d.long * 0.92, 0.3 + 0.25 * Math.sin(now * 0.7)); } else if (d.mind === 'sniff') follow = 0;
    else if (d.mind === 'read') { // up to it on the side of its person, who stops as soon as the leash would
      const q = d.at!, ax = p.x - q.x, az = p.z - q.z, a = Math.hypot(ax, az) || 1, l = 0.3 + 0.32 * T; tx = q.x + (ax / a) * l; tz = q.z + (az / a) * l; follow = 0; face = heading(q.x - c.x, q.z - c.z);
      const there = Math.hypot(tx - c.x, tz - c.z) < 0.3; if (there && !d.reads) { d.reads = 1e-6; d.left = 2.8 + 4.5 * Math.random(); } if (d.reads) d.reads += dt; if (d.reads || D > d.long * 0.6) who.heed = 0.3;
    }
    else if (d.mind === 'wait') { [tx, tz] = this.beside(d, 0.35, 0.48); follow = 0; face = d.stood > 3 && (now * 0.05) % 1 < 0.5 ? heading(p.x - c.x, p.z - c.z) + 0.5 * d.side : p.yaw; } else if (d.mind === 'greet') { const ax = s.x - p.x, az = s.z - p.z, a = Math.hypot(ax, az) || 1, l = clamp(a - 0.62, 0, d.long * 1.02); tx = p.x + (ax / a) * l; tz = p.z + (az / a) * l; follow = 0; face = heading(ux, uz); } else { const ax = p.x - s.x, az = p.z - s.z, a = Math.hypot(ax, az) || 1; tx = p.x + (ax / a) * 0.55; tz = p.z + (az / a) * 0.55; face = heading(ux, uz); }
    // Where the plow has been there is a bank of snow in the gutter: not in there while its person is on the sidewalk.
    const deep = this.land.g.stage.conditions.snowCover > 0.3 && !who.way && !ROAD.has(this.land.cls(p.x, p.z)); if (deep && ROAD.has(this.land.cls(tx, tz))) { const ax = tx - p.x, az = tz - p.z, n = Math.sin(p.yaw), q = Math.cos(p.yaw), r = ax * q - az * n; tx -= 2 * r * q; tz += 2 * r * n; if (ROAD.has(this.land.cls(tx, tz))) { tx = p.x + (tx - p.x) * 0.3; tz = p.z + (tz - p.z) * 0.3; } }
    // ---- its own legs take it there
    const ex = tx - c.x, ez = tz - c.z, e = Math.hypot(ex, ez), top = 1.6 + 3.2 * T, near = e < (d.v > 0.1 ? 0.10 : 0.28) && (!follow || d.pace < 0.2);
    let wx = near ? 0 : who.vx * follow + ex * 1.5, wz = near ? 0 : who.vz * follow + ez * 1.5, w = Math.hypot(wx, wz); if (w > top) { wx *= top / w; wz *= top / w; w = top; }
    if (c.body.down > 0.3 && D < d.long) wx = wz = w = 0; // on its feet first
    // A post between it and its person: round it, not against it.
    if ((d.rounds -= dt) > 0 && w > 0.1) { const a = d.round * 1.35, c0 = Math.cos(a), s0 = Math.sin(a), v = Math.max(w, 1.6), X = (wx * c0 - wz * s0) / w, Z = (wx * s0 + wz * c0) / w; wx = X * v; wz = Z * v; w = v; }
    // Around its person and around the player, not through them.
    for (const [ox, oz, r] of [[p.x, p.z, 0.36], [s.x, s.z, 0.46]]) { const ax = c.x - ox, az = c.z - oz, a = Math.hypot(ax, az) || 1e-3; if (a < r + 0.15 && level) { const k = ((r + 0.15 - a) / 0.15) * 1.2; wx += (ax / a) * k; wz += (az / a) * k; w = Math.hypot(wx, wz); } }
    const turn = w > 0.12 ? turnBy(c.yaw, heading(wx, wz)) : 0; if (w > 0.12) c.turn(heading(wx, wz), 2.2 + 2.6 * Math.min(1, w), dt); else if (face !== null && Math.abs(turnBy(c.yaw, face)) > 0.35) c.turn(face, 1.7, dt);
    d.v += ((w > 0.12 ? w * Math.max(0, Math.cos(turn)) : 0) - d.v) * gain(w > d.v ? 4.5 : 7, dt); if (d.v < 0.02) d.v = 0;
    let x = c.x - Math.sin(c.yaw) * d.v * dt, z = c.z - Math.cos(c.yaw) * d.v * dt;
    // The leash is as long as it is.
    const lx = x - p.x, lz = z - p.z, l = Math.hypot(lx, lz) || 1e-3; if (l > d.long) { x = p.x + (lx / l) * d.long; z = p.z + (lz / l) * d.long; }
    // Out of the way of the companion, and of its person when they turn round: that one comes last, or it would be pushed under their feet.
    for (const q of [who.mate, p]) if (q && level0(c.y, q.y)) {
      const own = q === p, room = own ? 0.36 : 0.45, ex = x - q.x, ez = z - q.z, e = Math.hypot(ex, ez) || 1e-3; if (e >= room) continue;
      const k = Math.max((room - e) * gain(16, dt), room - 0.09 - e) / e, a = own ? d.side * 0.1 : 0; x += (ex + Math.cos(p.yaw) * a) * k; z += (ez - Math.sin(p.yaw) * a) * k;
    }
    const y0 = this.land.ground(x, z, c.y), hit = this.land.g.world.collision;
    for (let i = 0; i < 4; i++) { // a wall pushes it out and the leash pulls it back: together that leads along the wall
      const q = hit.resolve(x, z, y0 + 0.05, y0 + T, 0.15, 0.12); x = q.x; z = q.z; if (!q.hx && !q.hz) break; if (!i && d.mind === 'heel' && l > 0.9 && !who.mate) d.side = d.side < 0 ? 1 : -1;
      const ex = x - p.x, ez = z - p.z, e = Math.hypot(ex, ez) || 1e-3; if (e <= d.long || i === 3) break; x = p.x + (ex / e) * d.long; z = p.z + (ez / e) * d.long;
    }
    { const got = Math.hypot(x - c.x, z - c.z); d.caught = w > 0.6 && Math.hypot(ex, ez) > 0.45 && got < 0.35 * w * dt ? d.caught + dt : Math.max(0, d.caught - 2 * dt); }
    if (d.caught > 0.05 && D > 0.88 * d.long) who.heed = Math.max(who.heed ?? 0, 0.3); // its person notices before the leash does
    if (d.caught > 0.12 && d.rounds < 0) { // the side on which its person is; and if that was wrong, the other one
      const side = (p.x - c.x) * who.vz - (p.z - c.z) * who.vx; d.round = d.rounds > -0.6 ? -d.round : side < 0 ? -1 : 1; d.rounds = 0.55; d.caught = 0;
    }
    const far = Math.hypot(x - c.x, z - c.z), most = 5 * dt; if (far > most) { x = c.x + ((x - c.x) * most) / far; z = c.z + ((z - c.z) * most) / far; } // pulled round a corner, it does not fly
    const y = this.land.ground(x, z, c.y), mx = (x - c.x) / dt, mz = (z - c.z) / dt; d.vx += (mx - d.vx) * gain(8, dt); d.vz += (mz - d.vz) * gain(8, dt);
    c.put(x, Math.abs(y - c.y) > 1 ? y : c.y + (y - c.y) * gain(18, dt), z); c.pace = Math.hypot(d.vx, d.vz) > 0.08 ? Math.hypot(d.vx, d.vz) : 0;
    who.tug = Math.hypot(x - p.x, z - p.z) - d.long;
    d.taut += (smooth(0.86, 1, Math.hypot(x - p.x, z - p.z) / d.long) - d.taut) * gain(9, dt);
    { const ex = x - p.x, ez = z - p.z, e = Math.hypot(ex, ez) || 1, n = Math.sin(p.yaw), q = Math.cos(p.yaw), k = gain(12, dt); d.px += ((-(ex * n + ez * q) / e) * d.taut - d.px) * k; d.pz += (((ex * q - ez * n) / e) * d.taut - d.pz) * k; }
    c.shown = who.scale ? clamp(p.scale / who.scale, 0, 1) : 1; // out of sight together
    // ---- what the rest of it does
    if ((d.next -= dt) < 0) { d.next = 5 + Math.random() * 9; d.back = 0.9 + Math.random() * 1.1; } d.back -= dt;
    const home = heading(p.x - c.x, p.z - c.z), happy = (friend && U < 3.5) || d.mind === 'greet' || p.mode === 'wave';
    c.mind = d.mind === 'greet' || (friend && d.back > -2 && d.mind !== 'sniff') || threat ? heading(ux, uz) : d.at ? heading(d.at.x - c.x, d.at.z - c.z) : d.back > 0 || (d.mind === 'wait' && d.stood > 2 && (now * 0.09) % 1 < 0.55) ? home : null; c.up = c.mind === home && d.mind !== 'heel' ? 0.42 : d.mind === 'greet' ? 0.38 : 0.1;
    if (happy) c.body.wag = 0.3; else if (d.mind === 'wait' && c.mind === home) c.body.wag = Math.max(c.body.wag, 0.05);
    if (c.pace) c.mood = 'stand'; else if (d.mind === 'sniff') c.mood = 'low'; else if (d.mind === 'read') c.mood = d.reads > 2.2 && (now * 0.31) % 1 < 0.22 ? 'stand' : 'low'; else if (d.mind === 'greet') c.mood = U < 1.1 && (now * 0.13) % 1 < 0.5 ? 'low' : 'look'; else if (d.mind === 'wait') { const u = (now * 0.021) % 1; c.mood = d.stood < 1.6 || (s.cold && u > 0.3 && u < 0.6) ? 'stand' : s.cold || s.rain > 0.1 ? 'sit' : d.stood > 45 && (d.sun || s.sun < 0) && U > 3 ? 'side' : d.stood > 14 && u > 0.6 ? 'lie' : u > 0.12 && u < 0.17 ? 'scratch' : 'sit'; if (!c.body.down) c.paw = d.side; } else c.mood = 'stand';
    if (d.mind !== 'wait' && !c.pace && Math.random() < dt * (0.02 + 0.12 * s.rain + 0.05 * s.snow)) c.body.shake = 0.8;
    c.live(dt);
    // The person looks down at it now and then.
    p.look = (now * 0.037) % 1 < 0.12 && d.mind !== 'ahead' && p.mode !== 'wave' || (d.reads > 0.4 && d.reads < 1.9) ? this.gaze(d) : null;
    if ((d.shine -= dt) < 0) { d.shine = 3 + Math.random() * 2; d.sun = this.land.sunny(x, y, z) ? 1 : 0; }
  }
  /** Is there time for it: on a sidewalk, not in two minds about a street, and nobody to meet? */
  private may(w: Owner) { return !w.way && (w.wait ?? 0) <= 0 && (w.next ?? -1) < 0 && w.p.mode !== 'wave'; }
  private done(d: Dog) { d.mind = 'heel'; d.left = 4 + 5 * Math.random(); d.at = null; d.reads = 0; d.nose = 8 + 15 * Math.random(); d.who.heed = 0.8; /* it comes away from there first, not round the far side of the tree */ }
  /** Something worth it that is ahead and within reach of the leash, on the side the dog is on if there is one, and not one of the last ones. */
  private found(d: Dog) {
    const p = d.who.p, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); let best: { x: number; z: number } | null = null, bd = 1e9;
    for (const q of this.land.posts(p.x, p.z, 6)) {
      const x = q.x - p.x, z = q.z - p.z, on = x * fx + z * fz, side = z * fx - x * fz, off = Math.abs(side); if (on < 0.4 || on > 5 || off < 0.5 || off > d.long + 0.4 || d.had.includes(q)) continue;
      const v = on + (side * d.side < 0 ? 1.5 : 0); if (v < bd && Math.abs(this.land.ground(q.x, q.z, p.y) - p.y) < 0.4) { bd = v; best = q; }
    }
    return best;
  }
  private readonly eyes = { x: 0, y: 0, z: 0 };
  private gaze(d: Dog) { const o = this.eyes; o.x = d.c.x; o.y = d.c.y + d.c.k.tall; o.z = d.c.z; return o; }
  private bark(d: Dog, s: Scene) { d.barked = 5 + Math.random() * 9; s.voices.bark(d.c.x, d.c.z, d.c.k.tall); d.c.body.want.jaw = 0.4; }

  private readonly h = new THREE.Vector3();
  draw(to: Draw, eye: { x: number; y: number; z: number }) {
    this.leads.begin();
    for (const d of this.all) {
      const c = d.c, p = d.who.p; to.beast(c, d.kind, c.y, d.sun);
      if (c.shown < 0.9 || Math.hypot(c.x - eye.x, c.z - eye.z) > 60) continue;
      // From the palm to a ring at the back of the neck.
      const B = c.body, k = B.k, n = Math.min(2, k.neck.length - 1), j = k.joints[k.neck[n]], r = k.thick?.[n] ?? 0.05; if (d.post) d.post.palm(this.h); else this.palm(p, d.hand, this.h);
      this.leads.put(c.x, c.y, c.z, B.P, k.neck[n], j.x, j.y, r, this.h, d.long * 1.04, c.y + 0.02, d.who.p.phase);
    }
    this.leads.end();
  }
}

const N = 14, TINTS = [0xb5342c, 0x2f4f8f, 0x2b2b2e, 0x3f7a4c, 0x8a5a2b, 0xd08a2a].map((h) => new THREE.Color(h));
/** Leashes and collars in one mesh. A leash hangs in a curve as long as there is some of it left, and runs straight when it is all out. */
class Leads {
  readonly mesh: THREE.Mesh; private n = 0; private pos: Float32Array; private nrm: Float32Array; private col: Float32Array;
  constructor(private readonly max: number) {
    const V = N * 3 + 16, g = new THREE.BufferGeometry(), I: number[] = []; this.pos = new Float32Array(max * V * 3); this.nrm = new Float32Array(max * V * 3); this.col = new Float32Array(max * V * 3);
    for (let m = 0; m < max; m++) { const b = m * V; for (let i = 0; i + 1 < N; i++) for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, a = b + i * 3; I.push(a + e, a + 3 + e, a + 3 + f, a + e, a + 3 + f, a + f); } for (let e = 0; e < 8; e++) { const f = (e + 1) % 8, a = b + N * 3; I.push(a + e, a + 8 + e, a + 8 + f, a + e, a + 8 + f, a + f); } }
    for (const [name, a] of [['position', this.pos], ['normal', this.nrm], ['color', this.col]] as const) { const q = new THREE.BufferAttribute(a, 3); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, q); }
    g.setIndex(I); g.setDrawRange(0, 0); this.mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
  begin() { this.n = 0; }
  private readonly a = new THREE.Vector3(); private readonly t = new THREE.Vector3(); private readonly s = new THREE.Vector3(); private readonly u = new THREE.Vector3();
  /** From the hand `h` to the neck of a dog at (X, Y, Z), whose bone `j` holds a ring of radius r about (jx, jy). `long` is all there is of it, `floor` the ground it does not go through. */
  put(X: number, Y: number, Z: number, P: Critter['body']['P'], j: number, jx: number, jy: number, r: number, h: THREE.Vector3, long: number, floor: number, tint: number) {
    if (this.n >= this.max) return; const V = N * 3 + 16, o = this.n++ * V * 3, { pos, nrm, col, a, t, s, u } = this, C = TINTS[Math.floor(tint * 97) % TINTS.length];
    // Collar: eight corners around the neck, square to the bone.
    const R = r * 1.1; for (let e = 0; e < 8; e++) for (const w of [0, 1]) { const q = (e / 8) * Math.PI * 2, c = Math.cos(q), n = Math.sin(q), i = o + (N * 3 + w * 8 + e) * 3; P.at(j, jx + (w - 0.5) * R * 0.34 - n * R * 0.45, jy + n * R + (w - 0.5) * R * 0.3, c * R); pos[i] = X + P.x; pos[i + 1] = Y + P.y; pos[i + 2] = Z + P.z; P.way(j, 0, n, c); nrm[i] = P.x; nrm[i + 1] = P.y; nrm[i + 2] = P.z; }
    P.at(j, jx - R * 0.45, jy + R * 1.05, 0); a.set(X + P.x, Y + P.y, Z + P.z);
    const d = Math.max(0.05, h.distanceTo(a)), sag = Math.sqrt(Math.max(0, 0.375 * d * (Math.min(long, d * 1.35 + 0.1) - d))), w = 0.0065;
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1), y = h.y + (a.y - h.y) * k - 4 * sag * k * (1 - k), slope = a.y - h.y - 4 * sag * (1 - 2 * k); t.set(a.x - h.x, slope, a.z - h.z).normalize(); s.set(-t.z, 0, t.x); if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize(); u.crossVectors(s, t);
      for (let e = 0; e < 3; e++) { const q = (e / 3) * Math.PI * 2, c = Math.cos(q), n = Math.sin(q), m = o + (i * 3 + e) * 3, nx = s.x * c + u.x * n, ny = s.y * c + u.y * n, nz = s.z * c + u.z * n; pos[m] = h.x + (a.x - h.x) * k + nx * w; pos[m + 1] = Math.max(floor, y) + ny * w; pos[m + 2] = h.z + (a.z - h.z) * k + nz * w; nrm[m] = nx; nrm[m + 1] = ny; nrm[m + 2] = nz; }
    }
    for (let i = 0; i < V; i++) { col[o + i * 3] = C.r; col[o + i * 3 + 1] = C.g; col[o + i * 3 + 2] = C.b; }
  }
  end() {
    const V = N * 3 + 16, g = this.mesh.geometry, m = this.n * V * 3; this.mesh.visible = this.n > 0; g.setDrawRange(0, this.n * ((N - 1) * 18 + 48));
    if (this.n) for (const name of ['position', 'normal', 'color']) { const a = g.getAttribute(name) as THREE.BufferAttribute; a.clearUpdateRanges(); a.addUpdateRange(0, m); a.needsUpdate = true; }
  }
}
