import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import type { Pose as Figure } from '../../game/avatar';
import type { Game } from '../../game/game';
import { HEAD, SEATS, SILL } from './car';
import type { Crowd } from './crowd';
import { Fleet, matrix, sway } from './fleet';
import { closing, FLOOR, type Pose } from './line';
import type { Ride, Trip } from './ride';
import type { Station } from './station';
import { Friend } from './window/friend';
import { Mist, PANES } from './window/glass';
import { PANE, place, ring, sheet, side, square, through, type Stroke } from './window/hand';
import { Rules } from './window/rules';
import { folded, gesture } from './window/umbrella';

const { sin, cos, tan, atan2, abs, min, max, hypot, exp, floor, random, PI } = Math;
const clamp = (v: number, a: number, b: number) => max(a, min(b, v)), turn = (a: number) => atan2(sin(a), cos(a)), lag = (k: number, dt: number) => 1 - exp(-k * dt), ease = (k: number) => k * k * (3 - 2 * k);
type V3 = [number, number, number];
/** Seconds without a stroke after which the view is free again. */
const REST = 2.2;

/** Window seat. Between two stations the glass fogs up, and something is on it already. One answer a stop, on any train, today or next week. Nobody is ever there. */
export class WindowSeat {
  readonly rules: Rules; readonly friend: Friend;
  private mist: Mist | null = null;
  /** The pane beside the seat, its side of the car, and where the middle of a field is on it. */
  private n = 1; private s: 1 | -1 = 1; private cx = 0.67; private at = '';
  /** A stop has gone by since somebody wrote last. Every new ride counts as one. */
  private due = true; private trip: Trip | null = null; private halt = -1; private shown = '';
  /** What the player has drawn, by window, and how often it has come back; and the rings of this game. */
  private drawn = new Map<string, { l: Stroke[]; n: number }>(); private rings = new Map<string, Stroke>();
  /** Drawing: how far the view has gone to the glass, where the finger is, the stroke under it, and seconds since the last one. */
  on = false; private k = 0; private fx = 0; private fy = 0; private pts: number[] = []; private down = false; private idle = 0; private began = false; private away = 0; private yaw = 0; private pitch = 0;
  /** A stroke that draws itself: a ring, or the line through them. */
  private auto: { p: number[]; t: number; long: number; i: number; w: number; then: () => void } | null = null;
  private lean = new THREE.Vector3(); private off: [number, number, number] = [0, 0, 0]; private told = 0; private squeak = 0;
  private stick: THREE.Object3D | null = null; private rain = 0; private sky: { of: object; rain: number; cloud: number; wet: number; snow: number } | null = null; private after = 0;
  private tap: { x: number; y: number; down: boolean; moved: boolean } | null = null;

  constructor(private g: Game, private fleet: Fleet, private ride: Ride, private crowd: Crowd, private station: (id: string) => Station) {
    this.rules = new Rules(g.store); this.friend = new Friend(g);
    g.quests.add({ id: 'window', name: 'Window seat', secret: true, xp: 200, hint: 'The window had been drawn on already.', what: 'Played four games against somebody who was never there.' });
    g.news.add({ id: 'window', ad: 'TO THE PERSON IN THE NEXT CAR: your move.', head: 'GAME ENDS AT BELMONT. BOTH SIDES CLAIM FUN.' });
    gesture(g); ride.guest = this;
    // A finger goes right onto the glass, and so does a mouse that the browser has not handed over.
    const el = g.stage.renderer.domElement, spot = (e: PointerEvent) => { const r = el.getBoundingClientRect?.() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight }; return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 }; };
    let id = -1;
    el.addEventListener('pointerdown', (e: PointerEvent) => { if (!this.on || id >= 0 || (e.pointerType !== 'touch' && g.input.locked)) return; id = e.pointerId; this.tap = { ...spot(e), down: true, moved: true }; });
    addEventListener('pointermove', (e) => { if (e.pointerId === id && this.tap) Object.assign(this.tap, spot(e), { moved: true }); });
    const up = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; if (this.tap) this.tap.down = false; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  // -------------------------------------------------------------- weather --
  /** Below 48 °F or in rain; and in the heat, when the air conditioning does it. */
  get cold(): 'cold' | 'hot' | null {
    const { conditions: c } = this.g.stage, { settings: q, live: L } = this.g;
    if (c.rain > 0.02 || c.snow > 0.02 || c.snowCover > 0.12) return 'cold';
    if (q.weather === 'live' && q.season === 'live' && L.age < 180 && L.data.weather) { const t = L.data.weather.temp; return t < 48 ? 'cold' : t > 86 ? 'hot' : null; }
    const [m, d, h] = local(c.time); // else what is usual on such a day
    return m >= 11 || m <= 3 || (m === 4 && d <= 12) ? 'cold' : (m === 7 || m === 8 || (m === 6 && d > 20)) && h >= 12 && h < 19 && c.cloud < 0.5 ? 'hot' : null;
  }

  // ---------------------------------------------------------- where one is --
  /** Seats by the window: those that look ahead. */
  private seated(t: Trip | null): t is Trip { return !!t && !(t as { deck?: unknown }).deck /* an open car has no windows */ && t.seat >= 0 && SEATS[t.seat][2] === 0 && abs(SEATS[t.seat][1]) > 1; }
  private settle(t: Trip) {
    const [x, z] = SEATS[t.seat]; this.s = z > 0 ? 1 : -1;
    this.crowd.vacate(t.tr, t.car, t.seat ^ 1); // one has to lean over there to see the glass
    // The pane beside or a little ahead, and the field in front of the eyes.
    const ahead = x + 0.34; this.n = PANES.findIndex(([a, b]) => ahead > a - 0.2 && ahead < b); if (this.n < 0) this.n = 2;
    const [a, b] = PANES[this.n]; this.cx = clamp(this.s > 0 ? b - ahead : ahead - a, 0.30, PANE.w - 0.30);
    this.at = `${t.tr.key}:${t.car}:${this.n}:${this.s}`; this.shown = ''; this.fx = this.cx; this.fy = 0.54;
  }

  // ------------------------------------------------------- the ride asks ----
  keys(): Key[] {
    const t = this.ride.trip; if (!this.seated(t) || t.outside) return [];
    if (this.on) return this.g.hud.touch ? [key('KeyF', 'F', 'Stop drawing')] : [this.g.input.padded ? key('Space', 'Space', 'Draw') : key('Mouse0', 'Mouse', 'Draw'), ...(this.moves ? [key('Digit1', '1 to 9', 'Square')] : []), key('KeyF', 'F', 'Stop drawing')];
    if (this.rules.part === 'umbrella' && this.stick) return [key('KeyF', 'F', 'Take the umbrella')];
    return [key('KeyF', 'F', 'Breathe on it')];
  }
  private get moves() { return this.rules.plays && !this.rules.done && this.mistK > 0.45 && !this.auto && !!this.cold; }
  private get mistK() { return this.mist?.k ?? 0; }
  takes(c: string) { return /^Digit[1-9]$/.test(c) && this.seated(this.ride.trip) && this.moves; }

  /** Before the ride looks at the keys. True while the hands are busy here: then nobody stands up. */
  input(dt: number, t: Trip): boolean {
    const { g } = this, I = g.input, P = g.player;
    if (!this.seated(t) || t.outside) { this.stop(); this.stepped = false; return false; }
    if (this.moves) for (let i = 0; i < 9; i++) if (I.hit(`Digit${i + 1}`)) { I.eat(`Digit${i + 1}`); this.start(t); this.mark(i % 3 + this.rules.left, floor(i / 3) + this.rules.top); }
    if (I.hit('KeyF')) {
      I.eat('KeyF');
      if (this.on) { this.stop(); return true; }
      if (this.rules.part === 'umbrella' && this.stick) { this.take(); return true; }
      this.start(t); this.mist?.breathe(this.fx, this.fy); audio.hiss(700, 0.5, 0.16, 0.7, 0, 0.22, 'bandpass', 420);
    }
    // The step that ended the drawing does not get one up as well: that takes another one.
    const steps = hypot(...I.move()) > 0.5; if (!steps) this.stepped = false;
    if (!this.on) return this.stepped;
    if (I.hit('KeyV') || steps) { this.stop(); return (this.stepped = steps); }
    // What the mouse or the stick would do to the view, it does to the finger.
    const dy = turn(P.yaw - this.yaw), dp = P.pitch - this.pitch, up = (I.held('ArrowUp') ? 1 : 0) - (I.held('ArrowDown') ? 1 : 0);
    const reach = 0.52; let x = this.fx - dy * reach, y = this.fy + dp * reach + up * dt * 0.4;
    const over = max(-x, x - PANE.w, -y, y - PANE.h, 0); x = clamp(x, 0.012, PANE.w - 0.012); y = clamp(y, 0.012, PANE.h - 0.012);
    if (this.auto) { /* the finger is busy */ } else if (this.tap) { const q = this.onGlass(this.tap.x, this.tap.y); if (q) { this.fx = q[0]; this.fy = q[1]; } } else { this.fx = x; this.fy = y; }
    // Whoever pushes on beyond the frame wants to look somewhere else.
    this.away = over > 0 && !this.down ? this.away + over : max(0, this.away - dt * 0.2);
    if (this.away > 0.30) { this.stop(); return true; }
    const hold = this.tap ? this.tap.down : I.held('Mouse0', 'Space'), hit = !this.auto && hold && !this.down;
    I.eat('Space'); I.eat('Mouse0');
    if (hit) { this.down = true; this.pts = [this.fx, this.fy]; } // nothing to see before it moves: a tap becomes a ring
    else if (this.down && hold) this.draw(dt);
    if (this.down && !hold) { this.down = false; this.lift(); }
    if (this.tap && !this.tap.down) this.tap = null;
    if (this.auto) this.play(dt);
    this.idle = this.down || this.auto ? 0 : this.idle + dt;
    if (this.began && this.idle > REST) this.stop();
    return true;
  }
  private start(t: Trip) { if (this.on) return; this.on = true; this.began = false; this.idle = this.away = 0; this.down = false; this.tap = null; this.aim(t, true); }
  stop() { if (!this.on) return; if (this.down) { this.down = false; this.lift(); } if (this.auto) { const a = this.auto; this.auto = null; a.then(); } this.on = false; this.tap = null; if (this.ride.act) this.ride.act.halves = undefined; }

  /** A piece of the stroke under the finger. */
  private draw(dt: number) {
    const p = this.pts, n = p.length, d = hypot(this.fx - p[n - 2], this.fy - p[n - 1]); if (d < 0.003 || !this.mist) return;
    p.push(this.fx, this.fy); this.mist.line(p, n / 2 - 1, n / 2, 0.013); this.mist.send(); this.began = true; if (this.mistK < 0.3 && this.mist.breath < 0.6) this.mist.breathe(this.fx, this.fy);
    this.rub(d / max(dt, 0.004), dt);
  }
  /** A finger on wet glass. */
  private rub(v: number, dt: number) { if ((this.squeak -= dt * min(3, v * 3)) > 0) return; this.squeak = 0.05 + random() * 0.06; const f = 620 + min(500, v * 420) + random() * 160; audio.tone(f, 0.012 + 0.010 * min(1, v), 0.07, 'sine', 0, 0.012, f * (0.9 + random() * 0.25)); audio.hiss(2600, 1.2, 0.012, 0.06, 0, 0.02); }

  /** The finger comes off: a move, or just a drawing. */
  private lift() {
    const p = this.pts, R = this.rules, q = this.box(p); this.pts = []; this.began = true; this.idle = 0;
    if (this.moves) {
      const at = square(R, this.cx, q.x, q.y), e = side(R);
      if (at && q.long < 0.035) { if (this.mark(...at)) return; } else if (at && q.size < e * 1.35 && q.size > e * 0.22 && q.long > q.size * 2.1 && hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]) < q.size * 0.7 && R.put(...at)) { // one's own ring stays the way it was made
        const [x, y] = place(R, this.cx, max(0, at[0]), max(0, at[1])), f = min(1, (e * 0.8) / q.size); this.rings.set(`${max(0, at[0]) - R.left},${max(0, at[1]) - R.top}`, { p: thin(p).map((v, i) => ((i % 2 ? q.y : q.x) + (v - (i % 2 ? q.y : q.x)) * f - (i % 2 ? y : x)) / e) }); this.answered(at); return;
      }
    }
    if (q.long < 0.004) { p.push(p[0] + 0.001, p[1]); this.mist?.line(p, 0, 1, 0.013); this.mist?.send(); }
    const s = { p: thin(p) }, m = this.drawn.get(this.at) ?? { l: [], n: 0 }; m.l.push(s); if (m.l.length > 60) m.l.shift(); m.n = 0; this.drawn.set(this.at, m); if (this.drawn.size > 12) this.drawn.delete(this.drawn.keys().next().value!);
    this.mist?.weep(s, 0.3);
  }
  private box(p: number[]) { let a = 9, b = -9, c = 9, d = -9, long = 0; for (let i = 0; i < p.length; i += 2) { a = min(a, p[i]); b = max(b, p[i]); c = min(c, p[i + 1]); d = max(d, p[i + 1]); if (i) long += hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); } return { x: (a + b) / 2, y: (c + d) / 2, size: max(b - a, d - c), long }; }
  /** Put a ring there. The finger does it by itself. */
  private mark(c: number, r: number): boolean {
    const R = this.rules; if (this.auto || !this.moves) return false;
    const w = R.w, h = R.h; if (!R.put(c, r)) return false;
    const grown = R.w !== w || R.h !== h; if (grown) this.write(true);
    const [x, y] = place(R, this.cx, max(0, c), max(0, r)), s = ring(x, y, side(R), 17 * (max(0, c) - R.left) + 37 * (max(0, r) - R.top) + 997);
    this.run(s, 0.55, () => this.answered([c, r])); return true;
  }
  private run(s: Stroke, long: number, then: () => void) { this.auto = { p: s.p, w: s.w ?? 0.013, t: -0.12, long, i: 0, then }; this.began = true; }
  private play(dt: number) {
    const a = this.auto!; a.t += dt; const n = a.p.length / 2 - 1, i = clamp(floor((a.t / a.long) * n), 0, n);
    if (a.t < 0) { const k = lag(18, dt); this.fx += (a.p[0] - this.fx) * k; this.fy += (a.p[1] - this.fy) * k; return; }
    if (i > a.i) { this.mist?.line(a.p, a.i, i, a.w); this.mist?.send(); this.rub(0.8, dt); a.i = i; }
    this.fx = a.p[i * 2]; this.fy = a.p[i * 2 + 1];
    if (i >= n) { this.auto = null; a.then(); }
  }
  private answered(_: [number, number]) {
    const R = this.rules, l = R.lines[R.lines.length - 1], own = R.part === 'rule' || R.part === 'more' || (R.part !== 'first' ? !!l : !!l); this.idle = 0;
    const t = own && l ? through(R, this.cx, l) : null; if (t) this.run(t, 0.35 + 0.06 * l.length, () => { this.idle = 0; });
    this.shown = this.key; // it is on the glass already
  }

  // -------------------------------------------------------- view and body --
  /** Where the eyes go and what they look at, in the frame of the car. */
  private aim(t: Trip, now = false) {
    const g = this.g, cam = g.stage.camera, v = tan((g.settings.fov * PI) / 360), a = cam.aspect, tall = a < 1, [pa, pb] = PANES[this.n], lo = (SILL + HEAD) / 2, d = clamp(max(0.45 / v, (tall ? 0.36 : 0.44) / (v * a)), 0.52, 1.16);
    const px = tall ? (this.s > 0 ? pb - this.cx : pa + this.cx) : (pa + pb) / 2, x = clamp(px, t.x - 0.12, t.x + 0.36);
    this.lean.set(x - t.x, lo + 0.02 - (FLOOR + 1.2), (1.334 - d) * this.s - t.z);
    const dx = px - x, dy = -0.03, dz = d * this.s, c = cos(t.a), s = sin(t.a), wx = dx * c + dz * s, wz = -dx * s + dz * c;
    const yaw = atan2(-wx, -wz), pitch = atan2(dy, hypot(dx, dz)); if (now) { this.yaw = g.player.yaw; this.pitch = g.player.pitch; }
    return [yaw, pitch];
  }
  private onGlass(x: number, y: number): [number, number] | null {
    const m = this.mist; if (!m) return null;
    const cam = this.g.stage.camera; cam.updateMatrixWorld(); RAY.setFromCamera(new THREE.Vector2(x, y), cam); INV.copy(m.mesh.matrix).invert(); RAY.ray.applyMatrix4(INV);
    const o = RAY.ray.origin, d = RAY.ray.direction; if (abs(d.z) < 1e-4) return null; const k = -o.z / d.z; return k < 0 ? null : [clamp(o.x + d.x * k + PANE.w / 2, 0.01, PANE.w - 0.01), clamp(o.y + d.y * k + PANE.h / 2, 0.01, PANE.h - 0.01)];
  }
  /** After the ride has carried the player along: turn the view to the glass. */
  private look(dt: number, t: Trip) {
    const P = this.g.player; // Whoever looks at the glass leans back a little by themselves, or they would have their nose on it.
    const [y, p] = this.aim(t), faces = this.on ? 1 : (this.mistK > 0.2 || this.rules.part === 'umbrella' ? 0.9 : 0) * ease(clamp((cos(P.yaw - y) - 0.35) / 0.4, 0, 1));
    this.k += (faces - this.k) * lag(this.on ? 7 : 4, dt); if (!this.on && this.k < 0.004) this.k = 0;
    this.busy = this.on && (this.down || this.auto || hypot(this.fx - this.was[0], this.fy - this.was[1]) > 0.0006) ? 0.9 : this.busy - dt; this.was = [this.fx, this.fy]; this.arm += ((this.on && this.busy > 0 ? 1 : 0) - this.arm) * lag(this.busy > 0 ? 14 : 6, dt);
    if (!this.on) return;
    const e = lag(8, dt); P.yaw = this.yaw + turn(y - this.yaw) * e; P.pitch = this.pitch + (p - this.pitch) * e; this.yaw = P.yaw; this.pitch = P.pitch;
    if (this.ride.act) this.ride.act.halves = this.g.hud.touch ? ['PaneL', 'PaneR'] : undefined;
  }
  /** The arm is up as long as the finger has something to do, and then out of the way. */
  private stepped = false; private arm = 0; private busy = 0; private was = [0, 0]; private slip = new THREE.Vector3(); private want = new THREE.Vector3();
  /** The curve carries the view along. */
  turned(d: number) { this.yaw += d; }
  /** The eyes lean over to the window. */
  view(cam: THREE.PerspectiveCamera, a: number) { if (!this.k) return; const k = ease(this.k), c = cos(a), s = sin(a), v = this.lean; cam.position.x += (v.x * c + v.z * s) * k; cam.position.y += v.y * k; cam.position.z += (-v.x * s + v.z * c) * k; }
  /** Where the figure has ended up under the eyes, in the frame of the car, seen from its seat. */
  body(x: number, y: number, z: number) { this.off = [x, y, z]; }
  /** The hand on the glass. */
  pose(sit: Figure): Figure {
    if (this.arm < 0.02 || this.g.hud.touch || !this.mist?.mesh) { this.slip.set(0, 0, 0); return sit; }
    const t = this.ride.trip!, k = ease(this.arm), s = this.s, [a, b] = PANES[this.n], tx = (s > 0 ? b - this.fx : a + this.fx) - t.x - this.off[0], ty = SILL + this.fy - FLOOR - this.off[1], tz = s * (1.334 - (this.down || (this.auto && this.auto.t > 0) ? 0.004 : 0.022)) - t.z - this.off[2];
    // Where the tip of the finger was in the last picture, and by how much it missed.
    { const A = this.g.avatar, h = A.hand(i_(s)); TIP.set(0.028, -0.172, -0.012).applyQuaternion(h.quaternion).add(h.position); if (k > 0.8) { const q = this.want, c = this.slip; c.x = clamp(c.x + (q.x - TIP.x) * 0.35, -0.12, 0.12); c.y = clamp(c.y + (q.y - TIP.y) * 0.35, -0.12, 0.12); c.z = clamp(c.z + (q.z - TIP.z) * 0.35, -0.12, 0.12); } this.want.set(tx, ty, tz); }
    const l = hypot(0.22, 0.66, 0.74), d: [number, number, number] = [0.22 / l, 0.66 / l, (0.74 / l) * s], i = i_(s), c = this.slip, w = [tx - d[0] * 0.178 + c.x, ty - d[1] * 0.178 + c.y, tz - d[2] * 0.178 + c.z], from = sit.hands[i], hand: [number, number, number] = [from[0] + (w[0] - from[0]) * k, from[1] + (w[1] - from[1]) * k, from[2] + (w[2] - from[2]) * k];
    const own = i ? [sit.hands[0], hand] : [hand, sit.hands[1]], tips = [...(sit.tips ?? [null, null])], palm = [...(sit.palm ?? [null, null])], bend: [V3 | null, V3 | null] = [null, null], point: [number, number] = [0, 0], grip: [number, number] = [0.27, 0.27];
    if (k > 0.3) { tips[i] = d; palm[i] = [0.35, -0.7, 0.62 * s]; point[i] = 1; grip[i] = 0.9; bend[i] = [-0.35, -1, 0.15 * s]; }
    return { ...sit, hands: own as Figure['hands'], tips: tips as Figure['tips'], palm: palm as Figure['palm'], bend, point, grip, twist: -0.18 * s * k, look: -0.05, face: -0.9 * s * k };
  }

  // -------------------------------------------------------------- the glass --
  private get key() { const R = this.rules; return `${this.at}|${R.part}${R.legs}${R.done}${R.w}${R.h}`; }
  /** Belmont is next, and its platform is not on this side. */
  private get other() { const t = this.trip; if (!t) return false; const l = t.tr.line, h = l.halts[l.next(t.tr.t)]; return h?.id === 'belmont' && this.fleet.sideAt(l, l.halts.indexOf(h)) !== this.s; }
  /** Draw what is on the pane now. */
  private write(again = false) {
    const m = this.mist!, own = this.drawn.get(this.at), game = this.cold ? sheet(this.rules, this.cx, this.g.store.data.look, { own: this.rings, seed: 1, other: this.other }) : [];
    if (this.rules.field.filter((v) => v === 2).length === 0) this.rings.clear();
    if (own && !again) { own.n++; if (own.n > 3) this.drawn.delete(this.at); }
    m.show(own && own.n <= 1 ? [...game, ...own.l] : game, own && own.n > 1 ? own.l : []); this.shown = this.key;
  }

  /** Runs every frame after the trains and the ride have moved. */
  update(dt: number) {
    const { g, rules: R } = this, t = this.ride.trip;
    this.shower(dt);
    if (this.after > 0 && (this.after -= dt) <= 0) g.quests.complete('window');
    if (!t) { if (this.trip) this.leave(); if (this.friend.person && this.friend.update(dt, eyes(g))) this.seenOff(); return; }
    if (t !== this.trip) { this.trip = t; this.due = true; this.halt = t.tr.halt; }
    // A stop: the doors open and the draught clears the glass.
    const { tr } = t, at = this.seated(t);
    if (tr.halt >= 0 && tr.halt !== this.halt) { this.halt = tr.halt; this.due = true; }
    const clears = tr.halt >= 0 && tr.open > 0.25;
    if (at) { const id = `${t.tr.key}:${t.car}:${t.seat}`; if (this.seatId !== id) { this.seatId = id; if (!this.mist) { this.mist = new Mist(g.settings.viewRadius < 400); g.stage.scene.add(this.mist.mesh); } this.mist.k = 0; this.settle(t); if (R.part === 'gone') R.find(); this.lean_(); } } else { this.seatId = ''; this.stop(); }
    const m = this.mist;
    if (m && at) {
      tr.line.car(Fleet.carAt(tr, t.car), Q); matrix(CAR.elements, 0, Q, sway(tr, t.car, this.fleet.clock)); m.hang(CAR, this.n, this.s);
      const c = this.cold, fogs = !!c && tr.halt < 0 && tr.v > 4 && !this.friend.person && R.part !== 'free' && R.part !== 'gone';
      if (clears) { if (m.k > 0) { m.k = max(0, m.k - dt / 2.4); if (m.k < 0.15) this.stop(); } }
      else if (fogs || (this.rules.fresh && c && tr.halt < 0 && tr.v > 4)) {
        if (m.k <= 0.001) { if (this.due) { R.next(); this.due = false; } this.write(); if (c === 'hot' && this.told !== 1) { this.told = 1; g.hud.say('The air conditioning is on. It is January in here.', 5); } }
        m.k = min(1, m.k + dt / 9);
        if (m.k > 0.7) g.quests.hint('window');
      } else if (!c && m.k > 0) m.k = max(0, m.k - dt / 6);
      else if (m.k <= 0 && this.shown !== `${this.at}|own`) { const own = this.drawn.get(this.at); m.show(own?.l ?? []); this.shown = `${this.at}|own`; }
      const rain = g.stage.conditions.rain; m.update(dt, tr.s, tr.halt >= 0 || tr.v < 25 ? min(1, rain * 1.4) : rain, !t.outside);
      this.look(dt, t);
    } else if (m) { m.mesh.visible = false; this.k = 0; }
    this.belmont(dt, t);
    if (this.stick) { tr.line.car(Fleet.carAt(tr, t.car), Q); matrix(CAR.elements, 0, Q, sway(tr, t.car, this.fleet.clock)); this.stick.matrix.multiplyMatrices(CAR, this.lying); this.stick.matrixWorldNeedsUpdate = true; if (this.umbrellaCar !== t.car) this.unstick(); }
  }
  private seatId = ''; private umbrellaCar = -1; private lying = new THREE.Matrix4();
  private leave() { this.trip = null; this.seatId = ''; this.stop(); this.k = 0; this.halt = -1; if (this.mist) this.mist.mesh.visible = false; this.unstick(); if (this.wet) { this.wet = false; this.rain = 210; } }

  // -------------------------------------------------------------- goodbye --
  private asked = false;
  private belmont(dt: number, t: Trip) {
    const { tr } = t, h = tr.halt >= 0 ? tr.line.halts[tr.halt] : null;
    if (h?.id === 'belmont' && this.rules.part === 'bye' && closing(h, tr.t) < -1.0 && !this.asked && !t.outside) {
      this.asked = true; tr.line.car(Fleet.carAt(tr, t.car), Q);
      const f = atan2(sin(this.g.player.yaw - (t.a - PI / 2)), cos(this.g.player.yaw - (t.a - PI / 2))), way: 1 | -1 = this.seated(t) && abs(f) < 0.35 ? this.s : f > 0 ? -1 : 1;
      this.friend.come(this.station('belmont'), Q, t.x, way);
    }
    if (!h) this.asked = false;
    if (this.friend.person && this.friend.update(dt, eyes(this.g))) this.seenOff();
  }
  private seenOff() { this.rules.waved(); this.after = 4.5; }

  /** The next time, it leans in the corner by the window. */
  private lean_() {
    this.unstick(); if (this.rules.part !== 'umbrella') return;
    const t = this.trip!, o = folded(); o.matrixAutoUpdate = false; o.name = 'umbrella-folded'; this.stick = o; this.umbrellaCar = t.car;
    // Its tip on the floor in front of the seat, the handle against the wall.
    this.lying.makeRotationFromEuler(new THREE.Euler(0.24 * this.s, 0.5, -0.10)).setPosition(SEATS[t.seat][0] + 0.44, FLOOR + 0.01, 1.03 * this.s); this.g.stage.scene.add(o);
  }
  private unstick() { const o = this.stick; if (!o) return; o.removeFromParent(); (o as THREE.Mesh).geometry.dispose(); this.stick = null; }
  private wet = false;
  private take() {
    this.unstick(); this.rules.take(); this.wet = true; audio.play('mount', 0.8); audio.tone(190, 0.08, 0.06, 'triangle', 0.1, 0.002, 140);
    this.g.hud.say(`New gesture: Yellow umbrella.${this.g.hud.how(' Hold T.', '')}`, 6);
  }
  /** And it does rain, whatever the forecast says: for three and a half minutes from the moment one gets off. */
  private shower(dt: number) {
    const c = this.g.stage.conditions; let s = this.sky;
    if (this.rain <= 0) { if (s) { if (s.of === c) Object.assign(c, { rain: s.rain, cloud: s.cloud, wet: s.wet, snow: s.snow }); this.sky = null; } return; }
    this.rain -= dt; if (s?.of !== c) s = this.sky = { of: c, rain: c.rain, cloud: c.cloud, wet: c.wet, snow: c.snow };
    const k = min(1, (210 - this.rain) / 12, this.rain / 20); c.rain = max(s!.rain, 0.55 * k); c.cloud = max(s!.cloud, 0.92 * min(1, k * 2)); c.wet = max(s!.wet, k); c.snow = s!.snow * (1 - k);
  }
}
const Q: Pose = { x: 0, y: 0, z: 0, a: 0, p: 0 }, CAR = new THREE.Matrix4(), INV = new THREE.Matrix4(), RAY = new THREE.Raycaster();
const TIP = new THREE.Vector3(), i_ = (s: number): 0 | 1 => (s > 0 ? 0 : 1);
const eyes = (g: Game) => { const c = g.stage.camera.position; return { x: c.x, y: c.y, z: c.z }; };
const DATE = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' });
let minute = -1, date: [number, number, number] = [1, 1, 12];
const local = (t: Date) => { const m = floor(t.getTime() / 60000); if (m !== minute) { minute = m; const p = Object.fromEntries(DATE.formatToParts(t).map((q) => [q.type, +q.value])); date = [p.month, p.day, p.hour]; } return date; };
/** Fewer points for a stroke that has to be kept. */
function thin(p: number[]) { const o = [p[0], p[1]]; for (let i = 2; i < p.length; i += 2) if (i === p.length - 2 || hypot(p[i] - o[o.length - 2], p[i + 1] - o[o.length - 1]) > 0.006) o.push(p[i], p[i + 1]); return o; }
