import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { solid } from '../../game/art';
import type { Act, Game } from '../../game/game';
import { steer } from '../../game/helm';
import { Rider } from '../../game/ride/rider';
import { soft, Spring } from '../../game/ride/feel';
import { byId, IDLE, Vehicle, type Def } from '../../game/vehicles';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { spot, top } from '../exteriors/crossings';
import { rumble } from '../baseball/button';
import { CLOSED } from '../street/closed';
import { angle, ARM, CAB, DEG, EAST, type End, FULL, gapAt, HALF, Leap, type Engine, STEP, WEST } from './model';
import type { Span } from './span';

const { min, max, abs, sin, cos, atan2, exp, sign, hypot, PI, random } = Math;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, clamp = (v: number, a: number, b: number) => min(b, max(a, v));

/** Where the cab waits: in the middle of the two lanes that lead east. */
export const LANE = 5.4, LINE = WEST - CAB.run;
/** Street behind the far hinge until it stands, and where the gate is that it rolls back into. */
const STOP = 22, BACK = -7.2, WATER = 0;

/** How it came out, for the card, the sign and the man in the house. */
export interface Outcome { end: End; feet: number; /** Seconds it waited, slope in degrees, how far the nose was off. */ wait: number; slope: number; miss: number; /** Metres it came down behind the tip, or before it. */ past: number; clean: boolean; /** Feet from tip to tip when it left. */ air: number }
type Phase = 'line' | 'wait' | 'go' | 'down' | 'wet' | 'back' | 'over';

/** From the line over the river: whoever sits in the cab rings, waits, and lets go. The numbers come from `Leap`; this puts the car where they say, on its springs, with its noise, and the camera beside it. */
export class Drive {
  phase: Phase = 'line';
  /** Seconds since the bell, of the bridge: they run slower while the cab flies. */
  T = 0;
  leap: Leap | null = null; outcome: Outcome | null = null;
  act: Act | null = null;
  car: Vehicle; engine: Engine = CAB;
  /** What the module does: at the bell, at the start, when it is decided, and when the card may come. */
  hears: (what: 'bell' | 'go' | 'off' | 'land' | 'splash' | 'crash' | 'over' | 'again' | 'leave') => void = () => {};
  /** Snow on the road. */
  slick = 0;
  /** Half the way between the axles. */
  private half = HALF; private told = false; private rest = 0; private since = 0; private rider: Rider;
  /** Place along the bridge and across it, height, nose up, turned to the left, right side down. */
  private s = LINE; private o = LANE; private y = 0; private pitch = 0; private yaw = 0; private roll = 0; private v = 0; private vo = 0; private vy = 0; private vs = 0; private spin = 0; private tip = 0;
  private far = 0; private was = { s: 0, y: 0, p: 0, o: 0 };
  private up = new Spring(); private dip = new Spring(); private droop = 0;
  private road: number[] = []; private scrape = 0; private soot = 0; private horn = 0; private struck = false; private shut = false; private tick = 0; private cap: Cap;
  private eye = new THREE.Vector3(); private at = new THREE.Vector3(); private fov = 50; private cut = true; private shake = 0; private look: 'chase' | 'side' | 'front' | 'river' | 'gate' = 'chase'; private lookFor = 0;
  /** For tests and films: no chance. */
  rnd: () => number = random;

  constructor(readonly g: Game, readonly span: Span, def: Def = byId('cab')) { this.car = this.make(def); this.rider = new Rider(g.avatar); this.cap = new Cap(g); }

  // --------------------------------------------------------------- the car --
  private make(def: Def) { const v = new Vehicle(def, this.g.world); if (def.id === 'cab') repaint(v.model.root); this.g.stage.scene.add(v.model.root); v.age = 1; this.half = v.def.base / 2; return v; }
  /** Another car on the line. */
  swap(def: Def, e: Engine) { if (this.car.def.id !== def.id) { this.car.dispose(); this.car = this.make(def); } this.engine = e; this.home(); }
  dispose() { this.car.dispose(); this.cap.dispose(); }

  /** Heights of the street before and behind the leaves, every half metre. */
  private survey() { const w = this.span.way; this.road = []; for (let s = -60; s <= 100; s += 0.5) { const [x, z] = spot(w, s, LANE); this.road.push(this.g.world.floor(x, z, 8.5).y); } }
  private H(s: number) { const f = clamp((s + 60) * 2, 0, this.road.length - 1.001), i = f | 0; return mix(this.road[i], this.road[i + 1], f - i); }
  private get hinge() { return top(this.span.way, WEST) + 0.01; }
  /** A wheel `d` metres past the west hinge, on the road or on the leaf; and `e` metres past the east one. */
  private west(d: number, a: number): [number, number] { return d <= 0 ? [WEST + d, this.H(WEST + d)] : [WEST + d * cos(a), this.hinge + d * sin(a)]; }
  private east(e: number, a: number): [number, number] { return e >= 0 ? [EAST + e, this.H(EAST + e)] : [EAST + e * cos(a), this.hinge - e * sin(a)]; }
  private stand(p: [number, number], q: [number, number]) { this.s = (p[0] + q[0]) / 2; this.y = (p[1] + q[1]) / 2; this.pitch = atan2(q[1] - p[1], q[0] - p[0]); }

  /** Back on the line. */
  home() {
    this.survey(); this.phase = 'line'; this.leap = null; this.outcome = null; this.told = false; this.T = this.rest = this.since = 0; this.v = this.vo = this.vy = this.vs = this.spin = this.tip = this.roll = this.yaw = 0; this.o = LANE; this.scrape = 0; this.struck = this.shut = false; this.horn = 0; this.shake = 0; this.tick = 0;
    this.up.set(0); this.dip.set(0); this.droop = 0; this.look = 'chase'; this.lookFor = 0; this.cap.hide(); this.engine ??= CAB;
    this.stand(this.west(LINE - WEST - this.half, 0), this.west(LINE - WEST + this.half, 0)); this.keep(); this.put(0, 0); this.car.feel.reset(); this.car.model.craft?.reset(this.car.feel);
  }
  private keep() { const w = this.was; w.s = this.s; w.y = this.y; w.p = this.pitch; w.o = this.o; }

  /** The car in the world. `k` says how much of the way from the last step to this one has passed. */
  private put(dt: number, k: number) {
    const { car: v, span } = this, w = this.was, s = mix(w.s, this.s, k), y = mix(w.y, this.y, k), p = mix(w.p, this.pitch, k), [x, z] = spot(span.way, s, mix(w.o, this.o, k)), R = v.model.root, air = this.phase === 'go' && this.leap?.part === 'air' || this.phase === 'wet';
    v.x = x; v.y = y; v.z = z; v.yaw = span.turn - PI / 2 + this.yaw; v.pitch = p; v.roll = this.roll; v.speed = this.v; v.vy = air ? this.vy : 0; v.grounded = !air; v.live = !!this.act; v.cls = 1;
    R.position.set(x, y, z); R.rotation.set(this.roll, v.yaw + PI / 2, p); R.scale.setScalar(1); R.visible = true;
    if (dt > 0) {
      for (const q of v.model.wheels) q.o.rotation.z -= (this.v * dt) / q.r; for (const q of v.model.steer) q.rotation.y = v.steer;
      const q = { ...IDLE, fwd: this.phase === 'go' ? 1 : 0, brake: this.phase === 'down' && this.far > 0, side: clamp(-this.vo / 3, -1, 1) };
      v.feel.update(dt, v, q); v.model.craft?.move(v.feel, dt, v, q);
    }
    // The springs of the game are for driving. These are for coming down from ten metres.
    const craft = v.model.craft as unknown as { o?: { body?: THREE.Object3D }; frame: { take(o: THREE.Object3D): { inner(o: THREE.Object3D): void } } } | undefined, body = craft?.o?.body;
    if (body) { body.position.y += this.up.x; body.rotation.z += this.dip.x; craft!.frame.take(R).inner(body); }
    if (v.def.id === 'cab') for (const q of v.model.wheels) (q.o.parent === R ? q.o : q.o.parent!).position.y = 0.34 - this.droop;
  }

  // --------------------------------------------------------------- playing --
  begin() {
    const { g } = this;
    this.home(); CLOSED.box = BOX; this.cut = true; g.player.autoRun = false;
    this.act = g.act = { title: 'The gap', keys: [], note: '', game: 'gap', music: 'none', why: 'You are in a cab', update: (dt) => this.update(dt), pose: (dt) => this.rider.ride(dt, this.car), view: (dt, cam) => this.view(dt, cam), cancel: () => this.end() };
    this.keys();
  }
  private keys() {
    const a = this.act; if (!a) return; const p = this.phase, fly = p === 'go';
    a.keys = [...(p === 'line' ? [key('Space', 'Space', 'Ring')] : p === 'wait' ? [key('Space', 'Space', 'Go')] : p === 'go' ? [] : [key('Space', 'Space', 'Again')]), ...(fly && !this.g.hud.touch ? [key('KeyW', 'W', 'Nose down'), key('KeyS', 'S', 'Nose up')] : []), key('KeyE', 'E', p === 'line' || p === 'over' ? 'Get out' : 'Leave')];
  }
  /** However it ends. The module puts the player somewhere. */
  private end() { if (!this.act) return; this.tell(); this.act = null; CLOSED.box = null; U.uBeamP.value.w = 0; this.g.stage.lens(); this.g.rig.cut(); this.rider.cut(); this.hears('leave'); }
  leave() { const { g } = this; if (!this.act) return; g.act = null; this.end(); }

  /** Hand in the result, once: when the car stands, or before that if somebody is in a hurry. */
  private tell() { if (this.told || !this.outcome) return; this.told = true; this.hears('over'); }
  /** Ring, and later let go; and once it is decided, again. `late` is how long ago the key was pressed. */
  press(late = 0) {
    if (this.phase === 'line') { this.phase = 'wait'; this.T = late; this.span.alarm = true; this.hears('bell'); this.keys(); return; }
    if (this.phase === 'wait') { this.T -= late; this.leap = new Leap(max(0, this.T), this.engine, this.slick); this.rest = late; this.phase = 'go'; this.keep(); this.hears('go'); this.kick(0.6); this.keys(); return; }
    if (this.phase === 'go' || (this.phase !== 'over' && this.since < 0.35)) return;
    this.tell();
    const wet = this.struck && this.look === 'river'; this.hears('again'); this.home(); this.span.set(0); this.span.gate[0] = 0; this.cut = true; this.keys(); // the cab is wet, the driver as well
    if (wet) for (let i = 0; i < 14; i++) this.drip();
  }

  update(dt: number) {
    const { g } = this, I = g.input;
    if (I.hit('KeyE')) { I.eat('KeyE'); audio.play('mount', 0.5); this.leave(); return; }
    if (!(dt > 0)) return;
    if (I.hit('Space')) { const l = I.late('Space'); I.eat('Space'); this.press(l); }
    this.since += dt; let [f, r] = I.move(); if (I.stick[0] || I.stick[1]) { f = steer(f, 0.25); r = steer(r, 0.2); } r += (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0);
    this.move(dt, clamp(f, -1, 1), clamp(r, -1, 1));
    const P = g.player; P.x = this.car.x; P.z = this.car.z; P.y = this.car.y; P.eyeY = P.y + 1.4; P.vx = P.vy = P.vz = 0; P.yaw = this.car.yaw; P.swimming = false; P.grounded = true;
    this.lamp(); this.noise(dt);
  }

  /** How fast time passes: at half speed over the river, at full speed again just before it matters. */
  private slow() { const l = this.leap; if (!l || l.part !== 'air') return 1; const left = this.lands - l.air; return 1 - 0.5 * soft(0, 0.12, l.air) * soft(0.04, 0.2, left); }
  /** Seconds in the air until it comes down, and whether that is on the other side. */
  private lands = 0; private over = false;

  /** One frame. `f` tips the nose, `r` steers. */
  move(dt: number, f: number, r: number) {
    const { span, leap: l } = this;
    if (this.phase === 'wait') { this.T += dt; span.set(angle(this.T)); this.droop *= exp(-9 * dt); if (abs(this.up.x) < 0.02 && this.rnd() < dt * 1.4) this.kick(0.10); this.T > 60 && this.press(0); } // nobody waits for a minute
    else if (l && this.phase === 'go') {
      this.rest += dt * this.slow(); l.nose = -f;
      while (this.rest >= STEP && this.phase === 'go') { this.rest -= STEP; this.keep(); this.step(l, r); }
      this.T = l.t; span.set(angle(this.T)); span.bars(dt, this.s > 2, 0);
    } else if (this.phase !== 'line') {
      for (this.rest += dt; this.rest >= STEP; this.rest -= STEP) { this.keep(); this.after(); }
      if (l && (this.phase !== 'down' || this.far < 4)) { this.T += dt; if (!this.shut) span.set(angle(this.T)); }
      if (this.phase === 'down' && this.far > 4 || this.phase === 'over') { this.shut = true; span.set(span.a - 20 * DEG * dt); }
    }
    this.up.to(0, 1.7, 0.2, dt); this.up.within(-0.17, 0.2); this.dip.to(0, 1.5, 0.22, dt); this.dip.within(-0.16, 0.16);
    const air = this.phase === 'go' && l?.part === 'air'; this.droop += ((air || this.phase === 'wet' ? 0.13 : 0) - this.droop) * (1 - exp(-(air ? 14 : 30) * dt)); if (air) this.up.x += (0.05 - this.up.x) * min(1, dt * 10);
    this.put(dt * this.slow(), this.phase === 'line' || this.phase === 'wait' ? 1 : this.rest / STEP); this.cap.update(dt, (s) => (s > EAST ? this.H(s) : this.hinge + max(0, min(ARM * cos(span.a), EAST - s)) * Math.tan(span.a)), span);
    this.particles(dt);
  }
  private kick(k: number, tip = 0) { this.up.v -= k; this.dip.v += tip; this.shake = max(this.shake, k * 0.12); }

  private step(l: Leap, r: number) {
    const part = l.part; l.step(); const a = angle(l.t); this.v = l.v;
    if (l.part === 'run' || l.part === 'leaf') {
      this.stand(this.west(l.d - this.half, a), this.west(l.d + this.half, a));
      // A little to the left, a little to the right; along the steel it costs speed.
      this.vo += (r * 3.4 * min(1, l.v / 7) - this.vo) * STEP * 7; this.o += this.vo * STEP; if (this.o < 1.75 || this.o > 8.8) { this.o = clamp(this.o, 1.75, 8.8); if (abs(this.vo) > 0.4) this.scrape = 0.12; this.vo = 0; l.v -= 2.4 * STEP; }
      this.yaw = -atan2(this.vo, max(3, l.v)); this.car.steer = this.yaw * 0.8; this.roll = clamp(-this.vo * 0.006, -0.03, 0.03);
      if (part === 'run' && l.part === 'leaf') { this.kick(0.4 + l.v * sin(a) * 0.09, 0.5 * sin(a)); this.sparks(this.s + 2.3, 0.25, 10 + 24 * sin(a), -1); audio.play('bump', 0.5 + 0.5 * sin(a)); rumble(0.4); }
      this.keepUp();
    } else if (l.part === 'air') {
      if (part !== 'air') { { const f = l.ahead(); this.lands = f.air; this.over = f.end !== 'short'; } this.look = this.dares ? 'side' : 'chase'; this.lookFor = 0; this.hears('off'); this.up.v += 0.7; }
      this.s = l.x; this.y = l.y + this.hinge; this.pitch = l.pitch; this.vy = l.vy; this.v = hypot(l.vx, l.vy); this.o += this.vo * STEP; this.yaw *= 0.995; this.vo *= 0.995;
    } else this.decide(l);
  }
  private keepUp() { if (this.scrape > 0) { this.scrape -= STEP; if (this.rnd() < 0.3) this.sparks(this.s + 1.6, 0.5, 2, this.o > LANE ? 1 : -1); } }
  /** Not worth a view from the river. */
  private get dares() { return (this.leap?.gap ?? 0) > 1.6; }

  private decide(l: Leap) {
    const e = l.end!; this.since = 0; this.outcome = { end: e, feet: l.landed ? Math.round(max(0, l.gap - gapAt(0)) * 32.8084) / 10 : 0, wait: l.wait, slope: l.slope / DEG, miss: l.miss / DEG, past: l.past, clean: e === 'clean', air: Math.round(max(0, l.gap - gapAt(0)) * 3.28084) };
    this.shut = false; this.vs = l.vx; this.vy = l.vy; this.spin = l.turn;
    if (l.landed) {
      this.phase = 'down'; this.far = l.d; this.v = l.v; this.kick(min(3.2, 0.9 + l.hit * 0.2), clamp(-l.miss * 3.5, -2, 2)); this.shake = 0.35 + 0.05 * l.hit; this.stand(this.east(this.far - this.half, angle(l.t)), this.east(this.far + this.half, angle(l.t)));
      this.sparks(this.s + (l.miss < 0 ? 2.2 : -2.2), 0.2, e === 'rough' ? 60 : 14, 0); if (e === 'rough') this.cap.fly(this.s + 1.5, this.y + 0.4, this.o + 0.9, l.v);
      for (let i = 0; i < 26; i++) { const [x, z] = this.world(this.s + (this.rnd() - 0.5) * 4, this.o + (this.rnd() < 0.5 ? -1 : 1) * (0.7 + 0.5 * this.rnd())); this.g.fx.add(x, this.y + 0.15, z, (this.rnd() - 0.5) * 5, 0.6 + 1.6 * this.rnd(), (this.rnd() - 0.5) * 5, 0.8 + 0.5 * this.rnd(), 0.35, 0xcfc7ba, 0.5, 1.7, 0); } // dust of a hundred and twenty years
      this.hears('land'); rumble(1);
    } else if (e === 'back') { this.phase = 'back'; this.look = 'gate'; this.lookFor = -0.9; this.far = l.d; this.v = 0; }
    else {
      this.phase = 'wet'; this.struck = false; this.from = this.look; this.flank = -1; this.look = 'river'; this.lookFor = 0; 
      if (e === 'short') { if (l.past > -4.5) { this.vs = -1.6; this.vy = 2.4; this.spin = 1.5; this.tip = 0.4; this.hears('crash'); this.shake = 0.8; this.sparks(this.s + 2.3, 0.4, 40, 0); } } // its nose has met the edge
      else { this.flank = 1; this.look = 'front'; this.vs = -0.3 - max(0, l.x - 36) / 1.7; this.vo = 7.2; this.vy = 9.8; this.y += 0.9; this.spin = e === 'nose' ? -2.2 : 1.8; /* over the railing */ this.tip = 2.2; this.hears('crash'); this.shake = 1; this.sparks(this.s, 0.3, 60, 0); this.cap.fly(this.s + 1.5, this.y + 0.4, this.o + 0.9, 5); }
    }
    this.keys();
  }

  /** What happens to the car once it is decided. */
  private after() {
    const h = STEP, a = this.span.a;
    if (this.phase === 'down') {
      const on = this.far < 0; this.v = on ? this.v + (14 * sin(a) * 0.35 - 1.5) * h : max(0, this.v - 13 * h); const was = this.far; this.far += this.v * h;
      if (was < this.half && this.far >= this.half) { this.kick(0.5 + this.v * sin(a) * 0.1, -0.9 * sin(a)); this.shake = max(this.shake, 0.4); this.sparks(this.s + 2.4, 0.15, 8 + 20 * sin(a), 0); audio.play('bump', 0.8); }
      this.stand(this.east(this.far - this.half, a), this.east(this.far + this.half, a));
      // It slides to a stop with its tail out.
      if (this.far > 2) { const k = soft(2, 14, this.far); this.yaw += (0.85 * k - this.yaw) * h * 2.6; this.roll += (0.05 * k * min(1, this.v / 6) - this.roll) * h * 6; this.o += (4.6 - this.o) * h * 0.5; this.car.steer = -this.yaw * 0.6; }
      if (this.v === 0 && this.phase === 'down') { this.phase = 'over'; this.since = 0; this.dip.v += 0.5; this.tell(); this.keys(); }
      if (this.far > STOP) this.v = max(0, this.v - 20 * h);
      return;
    }
    if (this.phase === 'back') {
      const wait = 0.9; if (this.since < wait) { this.stand(this.west(this.far - this.half, a), this.west(this.far + this.half, a)); return; }
      const lo = this.far > 0 ? 6 * sin(a) : 0.6; this.v = max(-11, this.v - (this.struck ? 0 : lo) * h); if (this.struck) this.v *= exp(-7 * h);
      this.far += this.v * h; this.stand(this.west(this.far - this.half, a), this.west(this.far + this.half, a)); this.yaw = 0.12 * sin(this.far * 0.5) * soft(2, -6, this.far);
      if (!this.struck && this.s < BACK + 5.6) { this.struck = true; this.v *= -0.25; this.kick(1.4, 1.6); this.shake = 0.6; this.horn = 5; this.since = wait; this.hears('crash'); this.sparks(this.s - 2.6, 0.5, 24, 0); }
      if (this.struck && this.since > wait + 1.1) { this.phase = 'over'; this.since = 0; this.tell(); this.keys(); }
      return;
    }
    if (this.phase === 'wet' || (this.phase === 'over' && this.outcome && (this.outcome.end === 'short' || this.outcome.end === 'nose' || this.outcome.end === 'tail'))) {
      if (!this.struck) {
        this.vy -= 14 * h; this.s += this.vs * h; this.y += this.vy * h; this.o += this.vo * h; this.pitch += this.spin * h; this.roll += this.tip * h;
        if (this.y < 6) this.s = clamp(this.s, 15.4, 38); // the piers
        if (this.y < WATER + 0.3) { this.struck = true; this.since = 0; this.kick(2, 1); this.shake = 0.5; this.splash(); this.hears('splash'); this.spin *= 0.3; this.vy *= 0.35; }
        return;
      }
      // It floats for a while, nose down, and goes with the river.
      const deep = WATER - 0.75 - 0.06 * min(8, this.since) + 0.07 * sin(this.since * 2.2), wrap = atan2(sin(this.roll), cos(this.roll)), up = atan2(sin(this.pitch), cos(this.pitch));
      this.vy += ((deep - this.y) * 22 - this.vy * 4.2) * h; this.y += this.vy * h; this.pitch = up + (-0.34 + 0.04 * sin(this.since * 1.7) - up) * h * 2.4; this.roll = wrap + (0.06 * sin(this.since * 1.3) - wrap) * h * 2.6; this.vs *= 1 - 1.5 * h; this.vo += (0.5 - this.vo) * h; this.s += this.vs * h; this.o += this.vo * h; this.yaw += 0.07 * h; this.v = 0;
      if (this.phase === 'wet' && this.since > 1.2) { this.phase = 'over'; this.since = 0; this.tell(); this.keys(); }
    }
  }

  // -------------------------------------------------------------- the view --
  private want(e: THREE.Vector3, t: THREE.Vector3, tall: boolean): number {
    const { span } = this, w = span.way, a = span.a, W = (v: THREE.Vector3, s: number, y: number, o: number) => { const [x, z] = spot(w, s, o); return v.set(x, y, z); }, H = this.hinge, s = this.car.x, c = this.s, y = this.y;
    void s;
    switch (this.look) {
      case 'chase': {
        const l = this.leap, on = l && this.phase === 'go' && l.part !== 'air' ? l.d : null, go = min(1, this.v / 13), { off, h } = this.car.def, long = max(0, off[0] - 1.6) * 1.9, high = max(0, h - 1.6) * 0.9, back = (tall ? 9.6 : 8.4) - 1.6 * go + long;
        if (on === null) { W(e, c - back - 1, y + 2.1 + high, this.o + (tall ? 0 : 1.2)); W(t, c + 26, H + 1.7 + 2.2 * sin(a), 4.2); return tall ? 58 : 42; }
        // Behind it on the same way, so that the camera climbs the leaf as well.
        const [s0, y0] = this.west(on - back, a), k = soft(-6, 9, on), up = 2.0 - 0.2 * go + high, [n0, n1] = on - back > 0 ? [-sin(a), cos(a)] : [0, 1]; W(e, s0 + n0 * up, y0 + n1 * up, this.o + 1.1 * (1 - k)); const [s1, y1] = this.west(on + 9, a); W(t, s1, y1 + 1.6 + 3 * (1 - k), mix(4.6, this.o, k)); return (tall ? 60 : 44) + 24 * soft(3, 14, this.v);
      }
      case 'side': { const m = mix(26.3, c, 0.5), k = min(1, this.lookFor / 3), r = (tall ? 30 : 18.5) + 4 * k; W(e, m - 3.5, H + ARM * sin(a) * 0.7 + 4.4 + k, this.o - r); W(t, mix(27, c, tall ? 0.9 : 0.72), mix(H + ARM * sin(a), y, 0.62), this.o); return tall ? 62 : 57; }
      case 'front': W(e, EAST + STOP - 1.5, H + 0.75, 7.6); W(t, mix(c, EAST + 9, 0.3), mix(y, H, 0.25) + 1.3, mix(this.o, 4.6, 0.4)); return tall ? 66 : 56;
      case 'river': { const down = soft(H + 8, 1, y); W(e, mix(this.s, 26, 0.4) - 9, max(2.2, mix(H + 9, 3.4, down)), this.o + this.flank * ((tall ? 22 : 14) - 3 * down)); W(t, this.s, max(0.2, y + 0.3), this.o); return tall ? 60 : 52; }
      case 'gate': W(e, 8.5, this.hinge + 1.5, 1.9); W(t, min(c, 14), y + 1, this.o); return tall ? 66 : 58;
    }
  }
  /** From the street to the water there is only a cut: on the way lies the bridge. */
  private get splashes() { return this.look === 'river' && (this.from === 'front' || this.flank > 0) && this.lookFor < 0.05; }
  private from = '';
  /** The side from which one sees it fall: the north, with the city behind, or the south. */
  private flank = -1;
  private E = new THREE.Vector3(); private A = new THREE.Vector3();
  private view(dt: number, cam: THREE.PerspectiveCamera) {
    this.lookFor += dt; const was = this.look, p = this.phase;
    const l = this.leap; if (this.look !== 'front' && (p === 'down' && this.since > 0.3 || p === 'go' && l?.part === 'air' && this.look === 'side' && this.over && (this.lands - l.air < 0.3 || (l.x > EAST - ARM * cos(this.span.a) && l.y < ARM * sin(this.span.a) + 0.7)))) { this.look = 'front'; this.lookFor = 0; } // it comes over the top of the street that stands there
    if (p === 'wet' && this.look === 'front' && this.since > 1 && !this.struck) { this.from = 'front'; this.look = 'river'; this.lookFor = 0; } // over the railing and out of sight, and there it comes
    if (p === 'over' && this.outcome?.end === 'clean' || p === 'over' && this.outcome?.end === 'rough') this.look = 'front';
    const tall = cam.aspect < 1, fov = this.want(this.E, this.A, tall), jump = this.cut || (was !== this.look && this.look === 'front') || this.splashes || (this.look === 'side' && this.lookFor <= dt * 1.01) || (this.look === 'gate' && this.lookFor <= dt && this.lookFor > 0);
    // Back far enough to have both leaves in the picture, and never through a truss: it swings out over the river on a spring of its own.
    const k = this.look === 'chase' ? 11 : this.look === 'side' ? 5.5 : this.look === 'river' ? 4 : 14, q = jump ? 1 : 1 - exp(-k * dt), n = jump ? 1 : 1 - exp(-(this.look === 'side' ? 9 : 12) * dt);
    if (this.look !== 'gate' || this.lookFor > 0) { this.eye.lerp(this.E, q); this.at.lerp(this.A, n); this.fov = mix(this.fov, fov, jump ? 1 : 1 - exp(-4 * dt)); }
    this.cut = false; this.shake *= exp(-5 * dt);
    const hum = this.phase === 'go' && this.leap?.part === 'leaf' ? 0.035 : 0, j = (this.shake * 0.5 + hum) * (this.g.settings.sway === 'off' ? 0.25 : 1), r = () => (this.rnd() - 0.5) * j;
    cam.position.set(this.eye.x + r(), this.eye.y + r(), this.eye.z + r()); cam.up.set(0, 1, 0); cam.lookAt(this.at.x, this.at.y, this.at.z);
    if (abs(cam.fov - this.fov) > 0.01) { cam.fov = this.fov; cam.updateProjectionMatrix(); }
    return true;
  }

  // ------------------------------------------------------- light and noise --
  private lamp() {
    const on = U.uNight.value > 0.35, p = U.uBeamP.value, q = U.uBeamD.value; if (!on) { p.w = 0; return; }
    const R = this.car.model.root; this.E.set(2.6, 0.7, 0).applyQuaternion(R.quaternion).add(R.position); p.set(this.E.x, this.E.y, this.E.z, 1.7); this.A.set(1, -0.05, 0).applyQuaternion(R.quaternion); q.set(this.A.x, this.A.y, this.A.z, 0.86);
  }
  private noise(dt: number) {
    const p = this.phase, l = this.leap, part = p === 'go' ? l!.part : '', v = this.v, on = part === 'run' || part === 'leaf', gear = v * 0.075 - Math.floor(v / 6.2) * 0.26;
    const dead = p === 'wet' || (p === 'over' && !!this.outcome && this.outcome.end !== 'clean' && this.outcome.end !== 'rough');
    audio.loop('engine', dead || part === 'air' ? 0 : on ? 0.24 : p === 'wait' ? 0.12 + 0.02 * sin(this.T * 19) : 0.10, on ? 0.95 + gear + v * 0.045 : p === 'back' ? 1.5 - 0.5 * min(1, this.since) : 0.72 + 0.04 * sin(this.T * 11));
    // The grating sings, higher and higher. At the edge everything stops, and there is only wind.
    audio.loop('hum', part === 'leaf' ? 0.5 : p === 'down' && this.far < 0 ? 0.4 : 0, 1.1 + v * 0.13 + (part === 'leaf' ? l!.d * 0.05 : 0)); audio.loop('breeze', part === 'air' ? 0.5 : 0, 1.6); audio.loop('skid', this.scrape > 0 ? 0.12 : p === 'down' && this.far > 0 ? 0.20 * min(1, v / 5) : p === 'back' && this.since < 0.9 ? 0.16 : 0, 0.8 + v * 0.015); audio.loop('water', dead && this.struck ? 0.05 : 0, 0.9);
    if (this.horn > 0) { this.horn -= dt; if ((this.tick -= dt) <= 0) { this.tick = 0.4; for (const f of [386, 489]) audio.tone(f, 0.07, 0.46, 'sawtooth', 0, 0.02); } }
  }

  // ----------------------------------------------------------- small stuff --
  private world(s: number, o: number): [number, number] { return spot(this.span.way, s, o); }
  /** `side` -1 or 1 for one flank, 0 for the whole width. */
  private sparks(s: number, up: number, n: number, side: number) { const fx = this.g.fx, r = this.rnd, w = this.span.way, ux = w.b[0] - w.a[0], uz = w.b[1] - w.a[1], l = hypot(ux, uz); for (let i = 0; i < n; i++) { const [x, z] = this.world(s + (r() - 0.5) * 0.6, this.o + (side ? side * 0.95 : (r() - 0.5) * 1.8)), v = -this.v * (0.1 + 0.4 * r()), c = (r() - 0.5) * 5; fx.add(x, this.y + up, z, (ux / l) * v - (uz / l) * c, 1 + 4.5 * r(), (uz / l) * v + (ux / l) * c, 0.35 + 0.5 * r(), 0.09 + 0.09 * r(), r() < 0.5 ? 0xffd070 : 0xff9a3c, 1, 0, 13); } }
  private particles(dt: number) {
    if ((this.soot -= dt) > 0) return; const { g: { fx }, phase: p, rnd: r } = this, l = this.leap; this.soot = 0.045;
    const puff = (s: number, o: number, y: number, c: number, a: number, size: number, up = 0.8) => { const [x, z] = this.world(s, o); fx.add(x, y, z, r() - 0.5, up, r() - 0.5, 0.9, size, c, a, 1.6, 0); };
    const tail = this.s - 2.6 * cos(this.pitch); if (p === 'line' || p === 'wait') { if (r() < 0.35) puff(tail, this.o + 0.5, this.y + 0.32, 0x9a948c, 0.28, 0.16, 0.35); } else if (p === 'go' && l!.part === 'run' && l!.age < 1.1) for (const q of [-0.8, 0.8]) puff(this.s - this.half, this.o + q, this.y + 0.1, 0xd8d2c8, 0.45, 0.35);
    else if (p === 'go' && l!.part !== 'air') puff(tail, this.o + 0.5, this.y + 0.3, 0x8a857c, 0.3, 0.2); else if (p === 'down' && this.far > 0 && this.v > 2) for (const q of [-0.8, 0.8]) puff(this.s - 1.2, this.o + q, this.y + 0.1, 0xe2ddd4, 0.4, 0.4); else if (p === 'back' && this.since < 0.9) for (const q of [-0.8, 0.8]) puff(this.s - this.half * cos(this.pitch), this.o + q, this.y - this.half * sin(this.pitch) + 0.2, 0xd8d2c8, 0.5, 0.4);
    else if (this.struck && (p === 'wet' || p === 'over') && r() < 0.5) { const [x, z] = this.world(this.s + 1.6 + r(), this.o + r() - 0.5); fx.foam.add(x, 0.05, z, 0.3, 1.6, 0.6, 0.6); }
  }
  private splash() { const { g: { fx }, rnd: r } = this, [x, z] = this.world(this.s, this.o); fx.foam.add(x, 0.06, z, 2.4, 3.2, 2.6, 0.95); fx.foam.add(x + 1, 0.06, z + 1, 1.4, 2.6, 2.0, 0.8); for (let i = 0; i < 110; i++) { const a = r() * 6.283, k = 1.2 + 4.2 * r(), u = r(); fx.add(x + cos(a) * k * 0.4, 0.2, z + sin(a) * k * 0.4, cos(a) * k, 4 + 9 * u * u, sin(a) * k, 1.0 + 0.7 * r(), 0.16 + 0.3 * r(), 0xeaf5f8, 0.75, 0.7, 11); } }
  private drip() { const r = this.rnd, [x, z] = this.world(this.s + (r() - 0.5) * 4, this.o + (r() - 0.5) * 1.8); this.g.fx.add(x, this.y + 0.4 + r(), z, 0, -0.2, 0, 0.5, 0.07, 0xcfe6ee, 0.8, 0, 9); }
}
void sign; void FULL;

/** Ground that is closed for traffic while somebody drives: the bridge and the street on both sides of it. */
const BOX = [-1266, -1112, 296, 376] as const;

/** Orange in place of yellow, from the makers of the cab, and worn. */
function repaint(o: THREE.Object3D) {
  o.traverse((m) => {
    const c = (m as THREE.Mesh).geometry?.getAttribute?.('pcol') as THREE.BufferAttribute | undefined; if (!c) return; const a = c.array as Uint8Array;
    for (let i = 0; i < a.length; i += 4) if (a[i] === 0xf6 && a[i + 1] === 0xb8 && a[i + 2] === 0x1a) { a[i] = 0xe8; a[i + 1] = 0x6a; a[i + 2] = 0x1e; }
    c.needsUpdate = true;
  });
}

/** A hubcap that has had enough: it leaves on its own, bounces down the leaf, rolls down Cortland Street and falls over. */
class Cap {
  private m: THREE.Mesh; private s = 0; private y = 0; private o = 0; private v = 0; private vy = 0; private vo = 0; private t = 9; private lie = 0;
  constructor(g: Game) { const S = new Shape(); S.tube([[0, 0, -0.02], [0, 0, 0.02]], [0.24, 0.17], 16, 0xe4e8ea, 10); this.m = solid(S, true); this.m.visible = false; g.stage.scene.add(this.m); }
  fly(s: number, y: number, o: number, v: number) { this.s = s; this.y = y; this.o = o; this.v = max(7, v * 0.75); this.vy = 4.5; this.vo = 0.5; this.t = 0; this.lie = 0; this.m.visible = true; }
  hide() { this.m.visible = false; this.t = 9; }
  update(dt: number, H: (s: number) => number, span: Span) {
    if (!this.m.visible || this.t > 30) return; this.t += dt; this.vy -= 12 * dt; this.s += this.v * dt; this.y += this.vy * dt; this.o = min(9.8, this.o + this.vo * dt);
    const f = H(this.s) + (this.lie ? 0.03 : 0.24);
    if (this.y < f) { this.y = f; if (this.vy < -1.6) audio.tone(1900 + 900 * random(), 0.05 * min(1, -this.vy / 6), 0.5, 'triangle', 0, 0.002); this.vy = this.vy < -0.8 ? -this.vy * 0.42 : 0; }
    this.v *= exp(-0.32 * dt); if (this.s > EAST + 40) this.v *= exp(-4 * dt); if (this.v < 2.2 || this.t > 6) { if (!this.lie) { for (let i = 0; i < 9; i++) audio.tone(1500 + i * 60, 0.03, 0.09, 'triangle', 0.12 * i * (1 - i * 0.045), 0.002); } this.lie = min(1, this.lie + dt * 1.1); this.v *= exp(-3 * dt); }
    const [x, z] = spot(span.way, this.s, this.o), R = this.m; R.position.set(x, this.y, z); R.rotation.order = 'YXZ'; R.rotation.set((this.lie * PI) / 2 + (this.lie && this.lie < 1 ? 0.12 * sin(this.t * 26) : 0), span.turn, -this.s / 0.24);
  }
  dispose() { this.m.removeFromParent(); this.m.geometry.dispose(); }
}
