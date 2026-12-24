import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import type { Pose as Figure } from '../../game/avatar';
import type { Act, Game } from '../../game/game';
import { EYE, OWN } from '../../player/player';
import { U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { DOOR, GAPE, INNER, SEATS, SIDE } from './car';
import { Fleet, shut, sway, type Train } from './fleet';
import { closing, EDGE, FLOOR, type Pose } from './line';
import type { Station } from './station';

const WALK = 2.3, SITTING = 1.2;
const E = (label: string) => key('KeyE', 'E', label), SPACE = (label: string) => key('Space', 'Space', label), V = (label: string) => key('KeyV', 'V', label);

/** A car without walls and what one does on it, in place of the usual seats and doors: flatcar.ts. All places are in the frame of the car, 0 is the floor. */
export interface Deck {
  title: string;
  /** Can feet be there while the gates are shut? */
  free(x: number, z: number): boolean;
  /** Seats: x, z, the way one faces (0 is ahead), and how much higher than on a seat of a train one sits. */
  seats: readonly (readonly [number, number, number, number])[];
  /** What E does while the train is on its way, if there is something. */
  does(): { label: string; act: () => void } | null;
  /** What Space says while one stands, such as "Sit". */
  sits?: string;
  /** The direction keys belong to something else on a seat: only Space gets up. */
  holds?: boolean;
  /** Every frame, after the steps of the player. */
  step?(dt: number, t: Trip): void;
  /** Has the figure done something of its own? */
  pose?(dt: number, t: Trip): boolean;
  /** The seat was taken or left. */
  seated?(seat: number): void;
  /** Doors are open at a stop: anything to do there comes before this. */
  left?(halt: string, last: boolean): void;
}

/** Aboard: which train and car, where in it, and what the player is up to. */
export interface Trip {
  tr: Train; car: number;
  /** Feet in the car's frame. */
  x: number; z: number;
  /** Seat taken, or -1. */
  seat: number;
  /** Station where the player got on. */
  from: string;
  outside: boolean; inYaw: number; inPitch: number;
  /** Turn of the car in the last frame, to carry the view around curves. */
  a: number;
  /** What kind of car it is, if it is none of the usual ones. */
  deck: Deck | null;
  /** Last stop announced, and whether the doors have been called out. */
  next: number; at: number; warned: boolean;
  lift: number; dist: number;
}

/** Somebody who has something at the player's seat, such as window.ts. */
export interface Guest {
  keys(): Key[];
  takes(code: string): boolean;
  /** Before the ride looks at the keys: true while hands and eyes are busy. */
  input(dt: number, t: Trip): boolean;
  /** The car has turned by so much. */
  turned(d: number): void;
  /** Move the eyes; `a` is the turn of the car. */
  view(cam: THREE.PerspectiveCamera, a: number): void;
  /** Where the figure is in the end, from its seat, in the frame of the car. */
  body(x: number, y: number, z: number): void;
  pose(sit: Figure): Figure;
}

/** Getting on, riding and getting off. */
export class Ride {
  trip: Trip | null = null;
  guest: Guest | null = null;
  private room: Room = { x: 0, z: 0, a: 0, hx: 7.2, hz: INNER + 0.04, y0: 0, y1: 0, color: 0xfff0d8, level: 0, keep: 0.46 };
  act!: Act;
  private step = 0;
  private told = 0;

  constructor(private g: Game, private fleet: Fleet, private station: (id: string) => Station) {}

  /** The deck of a flatcar. Set by flatcar.ts. */
  deck: Deck | null = null;

  get on() { return !!this.trip; }
  /** The train name on signs and in prompts. */
  static title(tr: Train) { return `${tr.line.route.line} to ${tr.line.route.to}`; }
  private last(tr: Train) { return tr.line.halts.length - 1; }

  /** The player's place in the frame of a car. y is above the car floor. */
  private inCar(tr: Train, i: number, o: { x: number; y: number; z: number }) {
    const P = this.g.player;
    tr.line.car(Fleet.carAt(tr, i), Q);
    const dx = P.x - Q.x, dz = P.z - Q.z, c = Math.cos(Q.a), s = Math.sin(Q.a);
    o.x = dx * c - dz * s; o.z = dx * s + dz * c; o.y = P.y - Q.y - FLOOR - Math.sin(Q.p) * o.x;
    return o;
  }

  /** Doors within reach: prompts, and walking straight in. */
  private look(dt: number) {
    const { g, fleet } = this, P = g.player;
    this.told = Math.max(0, this.told - dt);
    if (g.act || !g.garage.walking || P.swimming) return;
    for (const tr of fleet.list) {
      if (tr.halt < 0 || tr.near > 60 || tr.open < 0.55) continue;
      for (let i = 0; i < tr.cars; i++) {
        if (shut(tr, i)) continue;
        const c = this.inCar(tr, i, L);
        if (Math.abs(c.x) > 6 || Math.abs(c.y) > 0.9 || c.z * tr.side < 0 || c.z * tr.side > 4) continue;
        const d = Math.abs(c.x - DOOR) < Math.abs(c.x + DOOR) ? DOOR : -DOOR, off = Math.abs(c.x - d), out = c.z * tr.side - SIDE;
        if (off > 1.6 || out > 2.5) continue;
        if (tr.halt === this.last(tr)) {
          if (out < 0.5 && off < GAPE && !this.told) { this.told = 8; g.hud.say('This train leaves the map here. Take one going the other way.'); }
          continue;
        }
        if (off < GAPE - 0.17 && out < 0.1) { this.board(tr, i, c.x, (SIDE - 0.05) * tr.side); return; }
        g.prompts.offer({ label: i === tr.flat && this.deck ? 'Get on' : `Board the ${Ride.title(tr)}`, dist: out + off * 0.5, act: () => this.board(tr, i, d, 0.6 * tr.side) });
      }
    }
  }

  private board(tr: Train, car: number, x: number, z: number) {
    const { g } = this, P = g.player;
    if (g.garage.riding) g.garage.retire(true); // a jetpack on the back
    P.autoRun = false;
    P.vx = P.vy = P.vz = 0;
    tr.line.car(Fleet.carAt(tr, car), Q);
    this.trip = { tr, car, x, z, seat: -1, from: tr.line.halts[tr.halt].id, outside: false, inYaw: 0, inPitch: 0, a: Q.a, deck: car === tr.flat ? this.deck : null, next: -1, at: tr.halt, warned: false, lift: 0, dist: 12 };
    if (!this.trip.deck) g.rooms.add(this.room);
    audio.play('step');
    this.act = { title: this.trip.deck?.title ?? Ride.title(tr), moves: true, note: '', keys: [], why: 'You are on a train', update: (dt) => this.ride(dt), view: (dt, cam) => this.view(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.end(), takes: (c) => !!this.guest?.takes(c) };
    g.act = this.act;
    this.words();
  }

  /** Everything the ride set up goes away. The player stays where they are. */
  private end() {
    const { g } = this, t = this.trip;
    if (!t) return;
    this.trip = null;
    g.rooms.remove(this.room);
    if (g.act === this.act) g.act = null;
    g.stage.zoom = 0; g.stage.lens();
    g.player.autoRun = false;
    U.uBeamP.value.w = 0;
    g.rig.cut();
    if (t.seat >= 0) t.deck?.seated?.(-1);
  }

  /** Step out onto the platform, at a place in the car's frame. */
  private off(x: number, z: number, turn: boolean) {
    const { g } = this, t = this.trip!, P = g.player, tr = t.tr, st = this.station(tr.line.halts[tr.halt].id);
    tr.line.car(Fleet.carAt(tr, t.car), Q);
    const c = Math.cos(Q.a), s = Math.sin(Q.a), yaw = t.outside ? t.inYaw : P.yaw, pitch = t.outside ? t.inPitch : P.pitch;
    this.end();
    P.x = Q.x + x * c + z * s; P.z = Q.z - x * s + z * c;
    const [lx, lz] = st.local(P.x, P.z), p = st.on(lx, lz) ?? st.plan.plats[st.platOf(tr.line.index)];
    P.y = st.height(p, lx, lz); P.eyeY = P.y + EYE; P.vx = P.vy = P.vz = 0; P.grounded = true;
    P.yaw = turn ? Q.a - Math.PI / 2 - (Math.PI / 2) * tr.side : yaw; P.pitch = turn ? 0 : pitch;
    audio.play('step');
    if (st.plan.id !== t.from) g.quests.complete('lride');
    t.deck?.left?.(st.plan.id, tr.halt === this.last(tr));
  }

  /** Title, note and controls for the panel; on phones the controls are the buttons. */
  private words() {
    const t = this.trip!, { tr } = t, L2 = tr.line, n = L2.next(tr.t);
    this.act.note = tr.halt >= 0 ? `At ${L2.halts[tr.halt].name}` : n >= 0 ? `Next stop ${L2.halts[n].name}` : '';
    const does = tr.halt >= 0 && tr.open > 0.7 ? null : t.deck?.does(), more = this.guest?.keys() ?? [], id = `${t.seat >= 0}${t.outside}${does?.label ?? ''}${t.deck?.sits ?? ''}${more.map((k) => k.code + k.label).join()}`;
    if (this.wordsId === id && this.act.keys!.length) return;
    this.wordsId = id;
    this.act.keys = [E(does?.label ?? 'Get off'), ...(more.some((k) => k.code === 'Space') ? [] : [SPACE(t.seat >= 0 ? 'Stand' : t.deck?.sits ?? 'Sit')]), V(t.outside ? 'Inside' : 'Outside'), ...more];
  }
  private wordsId = '';

  /** Is this a spot in the car where feet can be? `open` lets people through the doors on one side. */
  private free(x: number, z: number, open: number) {
    const ax = Math.abs(x), az = Math.abs(z), D = this.trip!.deck;
    if (D) return open && z * open > 0.9 && Math.abs(ax - DOOR) < GAPE - 0.16 ? z * open < 3 : D.free(x, z);
    if (ax > 6.72) return false;
    if (open && z * open > 0 && Math.abs(ax - DOOR) < GAPE - 0.16) return z * open < 3;
    if (Math.abs(ax - DOOR) < 0.85) return az < 1.02;
    return ax > DOOR ? az < 0.6 : az < 0.24;
  }

  /** Runs instead of walking. */
  private ride(dt: number) {
    const { g } = this, t = this.trip!, { tr } = t, P = g.player, I = g.input, open = tr.halt >= 0 && tr.open > 0.7 ? tr.side : 0, busy = !!this.guest?.input(dt, t);
    if (I.hit('KeyV')) { // the game has just switched its own walking camera: put that back
      const c = g.store.data.camera; c.foot = c.foot === 'first' ? 'third' : 'first';
      t.outside = !t.outside;
      if (t.outside) { t.inYaw = P.yaw; t.inPitch = P.pitch; P.yaw = t.a - Math.PI / 2 - 0.62; P.pitch = -0.2; t.dist = 9; t.lift = 0; } else { P.yaw = t.inYaw; P.pitch = t.inPitch; }
    }
    if (!busy && I.hit('Space')) { I.eat('Space'); this.sit(); }
    if (I.hit('KeyE')) {
      I.eat('KeyE');
      if (open) { const d = t.x > 0 ? DOOR : -DOOR; this.off(d, (EDGE + 0.75) * open, true); return; }
      const does = t.deck?.does(); if (does) { does.act(); if (!this.trip) return; this.words(); return this.stay(dt); }
      const n = tr.line.next(tr.t);
      g.hud.say(tr.halt >= 0 ? (tr.t < tr.line.halts[tr.halt].from + 3 ? 'The doors are about to open' : 'The doors are closing. Next stop then.') : n >= 0 ? `The doors open at ${tr.line.halts[n].name}` : 'Wait for the next stop', 2.6);
    }
    P.yaw += ((I.held('ArrowLeft') ? 1 : 0) - (I.held('ArrowRight') ? 1 : 0)) * 1.9 * dt;
    if (!t.outside && !busy) {
      const [f, r] = I.move(), m = Math.hypot(f, r);
      if (m > 0.15) {
        if (t.seat >= 0) { if (m > 0.5 && !t.deck?.holds) this.sit(); } else {
          const v = WALK * (I.held('ShiftLeft', 'ShiftRight') ? 1.5 : 1), s = Math.sin(P.yaw), c = Math.cos(P.yaw), wx = (-s * f + c * r) * v * dt, wz = (-c * f - s * r) * v * dt, ca = Math.cos(t.a), sa = Math.sin(t.a), dx = wx * ca - wz * sa, dz = wx * sa + wz * ca, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.05));
          for (let i = 0; i < n; i++) { if (this.free(t.x + dx / n, t.z, open)) t.x += dx / n; if (this.free(t.x, t.z + dz / n, open)) t.z += dz / n; }
          this.step -= dt * m * 1.7;
          if (this.step <= 0) { this.step = 0.62; audio.play('step-soft', 0.7); }
        }
      }
      if (open && t.z * open > SIDE + 0.12) { this.off(t.x, Math.max(EDGE + 0.32, t.z * open) * open, false); return; }
      if (!open && Math.abs(t.z) > 1.02 && !(t.deck?.free(t.x, t.z))) t.z = Math.sign(t.z) * 1.02; // doors close behind someone standing in them
    }
    this.stay(dt);
  }
  private stay(dt: number) {
    this.call();
    if (this.trip) { this.trip.deck?.step?.(dt, this.trip); if (this.trip) this.words(); }
  }

  /** Announcements, the warning before the doors close, and the end of the line. */
  private call() {
    const { g } = this, t = this.trip!, { tr } = t, L2 = tr.line, n = L2.next(tr.t);
    if (tr.halt >= 0) {
      const h = L2.halts[tr.halt], left = closing(h, tr.t);
      if (t.at !== tr.halt && tr.open > 0.3) { t.at = tr.halt; t.warned = false; g.hud.line('Train', this.station(h.id).plan.say, 4.5); }
      if (tr.halt === this.last(tr) && left < 1.2) { const d = t.x > 0 ? DOOR : -DOOR; this.off(d, (EDGE + 0.75) * tr.side, true); this.told = 25; g.hud.say('End of the ride. The next train back is along in a minute or two.'); return; }
      if (!t.warned && left < 2.4 && !t.deck) { t.warned = true; g.hud.line('Train', 'Stand clear. Doors closing.', 2.4); }
    } else if (n >= 0 && t.next !== n && tr.t > (n ? L2.halts[n - 1].to : 0) + 3.2) {
      t.next = n; t.at = -1;
      const h = L2.halts[n], side = this.station(h.id).sideOf(L2.index);
      audio.tone(988, 0.1, 0.7, 'sine', 0); audio.tone(784, 0.1, 1.0, 'sine', 0.38);
      g.hud.line('Train', `Next stop ${h.name}. Doors open on the ${side > 0 ? 'right' : 'left'}${n === this.last(tr) ? '. Last stop on this map' : ''}.`, 5);
    }
  }

  /** A certain seat of a deck, or up with -1. */
  take(seat: number) {
    const t = this.trip, D = t?.deck; if (!t || !D || t.seat === seat) return;
    if (seat < 0) { this.rise(D, t); return; }
    this.settle(t, D.seats, seat); D.seated?.(seat);
  }
  private settle(t: Trip, seats: readonly (readonly number[])[], n: number) {
    t.seat = n; t.x = seats[n][0]; t.z = seats[n][1];
    if (!t.outside) { this.g.player.yaw = t.a - Math.PI / 2 + seats[n][2]; this.g.player.pitch = -0.02; }
    audio.play('mount', 0.6);
  }
  /** Take the closest empty seat, or get up. */
  private sit() {
    const { g } = this, t = this.trip!, D = t.deck, seats: readonly (readonly number[])[] = D?.seats ?? SEATS;
    if (D && t.seat >= 0) { this.rise(D, t); return; }
    if (t.seat >= 0) { const [x, z] = SEATS[t.seat]; t.seat = -1; t.x = Math.abs(x) > DOOR ? Math.max(-6.6, Math.min(6.6, x)) : x; t.z = Math.sign(z) * (Math.abs(x) > DOOR ? 0.5 : 0.2); audio.play('mount', 0.5); return; }
    let best = -1, bd = 2.6;
    seats.forEach(([x, z], i) => { const d = Math.hypot(x - t.x, z - t.z) - (Math.abs(z) > 1 && !D ? 0.12 : 0); if (d < bd && (D || !this.taken(t.tr, t.car, i))) { bd = d; best = i; } });
    if (best < 0) { g.hud.say('No free seat here', 2); audio.play('nope', 0.6); return; }
    this.settle(t, seats, best);
    D?.seated?.(best);
  }
  /** Up from a seat of a deck, to the nearest place where feet can be. */
  private rise(D: Deck, t: Trip) {
    const [x, z, f] = D.seats[t.seat]; t.seat = -1;
    let bd = 1e9; for (let r = 0.2; r < 2.4 && bd > 1e8; r += 0.2) for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, d = 1 - Math.cos(a + f); if (d < bd && D.free(X, Z)) { bd = d; t.x = X; t.z = Z; } }
    audio.play('mount', 0.5); D.seated?.(-1);
  }
  /** Is somebody sitting there? Set by the passengers. */
  taken: (tr: Train, car: number, seat: number) => boolean = () => false;

  /** Runs every frame after the trains have moved: carry the player along, or look for a door. */
  update(dt: number) {
    const t = this.trip, { g } = this, P = g.player;
    if (!t) { this.look(dt); return; }
    const s = Fleet.carAt(t.tr, t.car);
    t.tr.line.car(s, Q);
    let d = (Q.a - t.a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    P.yaw += d; t.inYaw += d; t.a = Q.a; this.guest?.turned(d);
    const c = Math.cos(Q.a), sn = Math.sin(Q.a);
    P.x = Q.x + t.x * c + t.z * sn; P.z = Q.z - t.x * sn + t.z * c; P.y = Q.y + FLOOR + Math.sin(Q.p) * t.x + (t.deck && t.seat >= 0 ? t.deck.seats[t.seat][3] : 0);
    P.vx = c * t.tr.v; P.vz = -sn * t.tr.v; P.vy = 0; P.eyeY = P.y + (t.seat >= 0 ? SITTING : EYE); P.grounded = true; P.swimming = false;
    const R = this.room;
    R.x = Q.x; R.z = Q.z; R.a = Q.a; R.y0 = Q.y + FLOOR - 0.35; R.y1 = Q.y + FLOOR + 2.25; R.level = 0.3 + 0.42 * U.uNight.value;
    // The headlight, for the view from outside and out of the front window.
    const on = U.uNight.value > 0.3, b = U.uBeamP.value;
    b.w = 0;
    if (on) { t.tr.line.car(Fleet.carAt(t.tr, 0), F); const ca = Math.cos(F.a), sa = Math.sin(F.a); b.set(F.x + ca * 7.4, F.y + 1.4, F.z - sa * 7.4, 1.5); U.uBeamD.value.set(ca * 0.995, -0.1, -sa * 0.995, 0.88); }
  }

  /** The camera: in the car, or outside and following it. */
  private view(dt: number, cam: THREE.PerspectiveCamera) {
    const { g } = this, t = this.trip!, P = g.player, roll = sway(t.tr, t.car, this.fleet.clock), W = g.world;
    const want = g.input.held('KeyZ') ? 24 - g.settings.fov : 0;
    if (Math.abs(g.stage.zoom - want) > 0.05) { g.stage.zoom += (want - g.stage.zoom) * (1 - Math.exp(-9 * dt)); g.stage.lens(); }
    t.tr.line.car(Fleet.carAt(t.tr, t.car), Q);
    const c = Math.cos(Q.a), s = Math.sin(Q.a);
    if (!t.outside) {
      const h = P.eyeY - P.y, z = t.z - roll * h; // leaning with the car
      cam.position.set(Q.x + t.x * c + z * s, P.eyeY + roll * t.z, Q.z - t.x * s + z * c);
      this.guest?.view(cam, Q.a);
      const along = P.yaw - (Q.a - Math.PI / 2);
      cam.rotation.set(P.pitch + Q.p * Math.cos(along) + roll * Math.sin(along), P.yaw, -roll * Math.cos(along) + Q.p * Math.sin(along));
      const own = g.under(dt, cam.position, t.seat < 0), R = g.avatar.root.position, x = R.x - P.x, y = R.z - P.z;
      this.guest?.body(x * c - y * s, R.y - P.y, x * s + y * c);
      return own;
    }
    // Outside: look for a height from which nothing stands in the way.
    P.pitch = Math.max(-1.35, Math.min(0.12, P.pitch));
    const y = Q.y + 3.3, clear = (pitch: number) => { const cp = Math.cos(pitch), bx = Math.sin(P.yaw) * cp, by = -Math.sin(pitch), bz = Math.cos(P.yaw) * cp; for (let d = 4; d <= 21; d += 0.75) { const X = Q.x + bx * d, Y = y + by * d, Z = Q.z + bz * d; if (Y < W.surface(X, Z).y + 0.5 || W.collision.blocked(X, Z, Y - 0.4, Y + 0.4) || W.slab(X, Z, Y - 0.4, Y + 0.4)) return d - 1; } return 20; };
    let up = 0, room = 0;
    for (let k = 0; k <= 8; k++) { const r = clear(Math.max(-1.45, P.pitch - k * 0.14)); if (r > room + 1.5) { room = r; up = k * 0.14; } if (r > 17) break; }
    const e = (k: number) => 1 - Math.exp(-k * dt);
    t.lift += (up - t.lift) * e(2.5);
    t.dist += (Math.min(t.deck ? 9 : 19, Math.max(4.5, room)) - t.dist) * e(room < t.dist ? 9 : 1.6);
    const p = Math.max(-1.45, P.pitch - t.lift), cp = Math.cos(p);
    cam.position.set(Q.x + Math.sin(P.yaw) * cp * t.dist, y - Math.sin(p) * t.dist, Q.z + Math.cos(P.yaw) * cp * t.dist);
    cam.rotation.set(p, P.yaw, 0);
    return true;
  }

  /** Sitting or standing in the car. Inside the player sees their own body, which leans with the car. */
  private pose(dt: number) {
    const { g } = this, t = this.trip!, A = g.avatar, P = g.player, R = A.root, sits = t.seat >= 0, yaw = sits ? t.a + (t.deck?.seats ?? SEATS)[t.seat][2] : (t.outside ? t.inYaw : P.yaw) + Math.PI / 2;
    t.tr.line.car(Fleet.carAt(t.tr, t.car), Q);
    R.position.set(P.x, P.y, P.z); R.rotation.set(0, yaw, 0);
    if (!t.outside && !sits) R.scale.setScalar(OWN);
    if (t.deck?.pose?.(dt, t)) { /* it has done something of its own */ } else if (sits) A.update(dt, 'ride', 0, { pose: this.guest?.pose(SIT) ?? SIT }); else A.update(dt, 'stand', 0, { on: Q });
    if (t.outside) return;
    const roll = sway(t.tr, t.car, this.fleet.clock);
    R.position.y += roll * t.z;
    R.quaternion.setFromEuler(TILT.set(-roll, Q.a, Q.p, 'YZX')).multiply(TURN.setFromAxisAngle(UP, yaw - Q.a));
  }
}

const TILT = new THREE.Euler(), TURN = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 }, F: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 }, L = { x: 0, y: 0, z: 0 };
/** How the player sits on any seat of a train. */
export const SIT: Figure = { hip: [-0.04, 0.52, 0], lean: -0.06, hands: [[0.27, 0.575, 0.12], [0.27, 0.575, -0.12]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, -0.12, -0.12], [1, -0.12, 0.12]], seat: true, feet: [[0.42, 0.08, 0.1], [0.42, 0.08, -0.1]], toe: [0, 0] };
