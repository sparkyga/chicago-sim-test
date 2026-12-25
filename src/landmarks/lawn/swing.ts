import * as THREE from 'three';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { Cues } from '../courts/cue';
import { Bag, CLUBS, LATE, OVER, power, pure, STEP, step, tapped, TEE, wordFor, type Field, type Lie, type Shot } from './drive';
import { FALL, golferOf, LONG, type Golfer } from './golfer';
import { golf as sound } from './golfsounds';
import { audio, clamp, clubShape, cos, type Kit, lag, max, min, PI, sin, type V3 } from './kit';
import { solid } from '../../game/art';

/** One swing for the range, the flags, the ballpark and the lakefront.
 *
 *  Hold: the club goes back and an arc on the ground fills with the yards of this club. Let go: a ring closes around the ball; tap when it is there. Everything that counts is in
 *  drive.ts, this is what one sees and hears of it. */

/** The arc begins behind the ball on the left, where the feet are, and runs round by the right to the front. Angles as in mathematics, with the target straight up. */
const FROM = (222 * PI) / 180, SPAN = (222 * PI) / 180, RADIUS = 0.64, NEAR = 0.15;

/** The signs of a swing on the ground around the ball: arc, yards, closing ring. Two draw calls. */
export class Meter {
  readonly mesh: THREE.Mesh; readonly numbers = new Cues([5.3, 5.3, 5.3, 5.3, 5.3, 5.3, 5.3]);
  private u = { uFill: { value: 0 }, uWant: { value: -1 }, uRing: { value: -1 }, uShow: { value: 0 }, uGold: { value: 0 }, uTick: { value: 0.1 }, uGo: { value: 0 }, uNight: U.uNight };
  private marks: number[] = [];
  private full = 100;
  constructor() {
    const S = 0.86, m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -10, uniforms: this.u,
      vertexShader: 'varying vec2 q; void main() { q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // q: to the right and toward the player (metres). a runs from 0 at the beginning of the arc to 1 at its end, 110 % of a full swing.
      fragmentShader: `varying vec2 q; uniform float uFill, uWant, uRing, uShow, uGold, uTick, uGo, uNight;
        const vec3 gold = vec3(1.0, 0.63, 0.10), pale = vec3(0.97, 0.96, 0.92), dark = vec3(0.03, 0.06, 0.05);
        void main() {
          float d = length(q), e = max(fwidth(d), 1e-4), a = mod(atan(-q.y, q.x) - ${FROM.toFixed(5)}, 6.2831853) / ${SPAN.toFixed(5)}, x = abs(d - ${RADIUS.toFixed(3)});
          float inside = clamp(a * ${(RADIUS * SPAN).toFixed(3)} / e + 0.5, 0.0, 1.0) * clamp((1.0 - a) * ${(RADIUS * SPAN).toFixed(3)} / e + 0.5, 0.0, 1.0);
          vec3 c = dark; float o = 0.0;
          if (a < 1.05) {
            float on = clamp((uFill - a) * ${(RADIUS * SPAN).toFixed(3)} / e + 0.5, 0.0, 1.0), h = mix(0.007, 0.021, on), line = clamp((h - x) / e + 0.5, 0.0, 1.0) * inside, rim = clamp((0.034 - x) / e + 0.5, 0.0, 1.0) * inside;
            float n = a / uTick, t = abs(fract(n + 0.5) - 0.5) * uTick * ${(RADIUS * SPAN).toFixed(3)}, tick = clamp((0.005 + e * 0.3 - t) / e + 0.5, 0.0, 1.0) * clamp((0.030 - x) / e + 0.5, 0.0, 1.0) * inside;
            float w = uWant < 0.0 ? 0.0 : clamp((0.019 - abs(a - uWant)) * ${(RADIUS * SPAN).toFixed(3)} / e + 0.5, 0.0, 1.0) * clamp((0.042 - x) / e + 0.5, 0.0, 1.0);
            c = mix(dark, pale, max(line, tick)); o = max(rim * 0.40, max(line * mix(0.55, 1.0, on), tick * 0.7));
            c = mix(c, gold, w); o = max(o, w);
          }
          // The ring that closes, and the one it closes upon.
          if (uRing > 0.0) {
            float k = clamp((0.010 + e * 0.7 - abs(d - ${NEAR.toFixed(3)})) / e + 0.5, 0.0, 1.0), r = clamp((0.013 + e * 0.7 - abs(d - uRing)) / e + 0.5, 0.0, 1.0), s = clamp((0.024 + e - min(abs(d - ${NEAR.toFixed(3)}), abs(d - uRing))) / e + 0.5, 0.0, 1.0);
            vec3 g = mix(dark, gold, k); float p = max(k * uGo, s * 0.35 * uGo);
            g = mix(g, mix(pale, gold, uGold), r); p = max(p, r * uGo);
            c = mix(c, g, clamp(p * 1.4, 0.0, 1.0)); o = max(o, p);
          }
          o *= uShow;
          if (o < 0.01) discard;
          gl_FragColor = vec4(c * (1.0 - 0.15 * uNight), o);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), m);
    this.mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-S, 0, -S, -S, 0, S, S, 0, S, S, 0, -S], 3)); this.mesh.geometry.setIndex([0, 1, 2, 0, 2, 3]);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 11; this.mesh.visible = false; this.mesh.name = 'lawn-swing'; this.numbers.mesh.visible = false; this.numbers.mesh.name = 'lawn-yards';
  }
  /** Yards of a full swing with this club: which round numbers stand at the arc. */
  set(full: number) {
    this.full = full;
    const gap = full < 80 ? 20 : full < 135 ? 25 : full < 200 ? 50 : 50;
    this.marks = []; for (let y = gap; y <= full * OVER - gap * 0.18; y += gap) this.marks.push(y);
    this.u.uTick.value = gap / full / OVER;
  }
  private turn(p: number) { return FROM + (p / OVER) * SPAN; }
  /** Show it around a ball at x, y, z for somebody who looks along `yaw`. `p`: how far back the club is; `want`: yards that are asked for, or 0; `ring`: 1 far away, 0 at the ball, less than 0 for none. */
  show(x: number, y: number, z: number, yaw: number, p: number, want: number, ring: number, gold: number, dt: number, on = true) {
    const { u, numbers: N } = this, c = cos(yaw), s = sin(yaw), k = (u.uShow.value += ((on ? 1 : 0) - u.uShow.value) * lag(on ? 9 : 6, dt));
    this.mesh.visible = k > 0.01; if (!this.mesh.visible) { N.mesh.visible = false; return; }
    this.mesh.position.set(x, y, z); this.mesh.rotation.y = yaw;
    u.uFill.value = p / OVER; u.uWant.value = want ? want / this.full / OVER : -1; u.uRing.value = ring < 0 ? -1 : NEAR + (RADIUS - NEAR) * ring; u.uGold.value = gold; u.uGo.value += ((ring < 0 ? 0 : 1) - u.uGo.value) * lag(ring < 0 ? 5 : 40, dt);
    /** A number lying on the ground at u to the right and v toward the target. */
    const put = (i: number, n: number, U0: number, V0: number, size: number, a: number, g: number) => N.show(i, x + U0 * c - V0 * s, y + 0.004, z - U0 * s - V0 * c, size, a, n, g, yaw);
    for (let i = 0; i < 6; i++) { const m = this.marks[i]; if (m === undefined) { N.hide(i); continue; } const a = this.turn(m / this.full), r = RADIUS + 0.135; put(i, m, cos(a) * r, sin(a) * r, 0.034, (p > 0 && ring < 0 ? 0.95 : 0.7) * k * (ring >= 0 ? 0.25 : 1), 0); }
    // How far this swing would go, in front of the ball.
    if (p > 0.02 && ring < 0) put(6, Math.round(p * this.full), 0, 1.02, 0.085, k, want && Math.abs(p * this.full - want) < want * 0.025 ? 1 : 0); else N.hide(6);
  }
  hide() { this.mesh.visible = this.numbers.mesh.visible = false; this.u.uShow.value = 0; this.u.uGo.value = 0; for (let i = 0; i < 7; i++) this.numbers.hide(i); }
}

/** The whole swing of one player: button, club, body, ball. The games say where the ball lies and look at what comes of it. */
export class Swing {
  readonly me: Golfer;
  readonly meter = new Meter();
  /** `ready` at the ball, `back` while the button is held, `down` until the ball is hit, then `gone`. */
  phase: 'ready' | 'back' | 'down' | 'gone' = 'ready';
  club = 0;
  /** Share of a full swing. */
  p = 0;
  /** Seconds the tap was off, once there was one. */
  e: number | null = null;
  /** The ball in the air. What a late tap changes is changed at once, a few metres from the club, where nobody sees it. */
  shot: Shot | null = null;
  /** A tap can still change it. */
  open = false;
  private t = 0; private hold = -1; private acc = 0; private from: V3 = [0, 0, 0]; private yaw = 0; private lie = TEE; private seed = 1; private p0 = 0; private told = false; private gone = 0; private left = 0;
  private mesh: THREE.Mesh | null = null; private kind = '';

  constructor(readonly g: Game, readonly kit: Kit, public bag: Bag) { this.me = golferOf(g); g.stage.scene.add(this.meter.mesh, this.meter.numbers.mesh); }

  /** Share of its yards a club has where the ball lies. */
  keep = 1;
  /** Choose a club. */
  take(i: number) {
    this.club = i; this.meter.set(this.full);
    const id = CLUBS[i].id;
    if (id !== this.kind) { this.mesh?.geometry.dispose(); this.mesh = solid(clubShape(id === 'wedge' || id === 'iron' ? 'iron' : 'wood', LONG[id])); this.mesh.name = 'lawn-club'; this.kind = id; this.me.take(id, this.mesh); } else if (this.me.holding !== this.mesh) this.me.take(id, this.mesh);
  }
  /** Back to the ball. */
  ready() { this.phase = 'ready'; this.t = 0; this.hold = -1; this.e = null; this.shot = null; this.open = false; this.p = 0; }
  get full() { return this.bag.full(this.club) * this.keep; }
  /** Yards it would go now. */
  get yards() { return this.p * this.full; }
  /** One word for the last hit. */
  get word() { return wordFor(this.e, this.lie.hard, this.p); }
  get how() { return tapped(this.e ?? 1, this.lie.hard, this.p).how; }
  private get dice() { let a = this.seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; }

  /** One frame. `at` is the ball, `yaw` where it should go. Gives 'hit' in the frame in which the club meets the ball, and 'off' when the button was taken away. */
  update(dt: number, at: V3, yaw: number, field: Field, lie: Lie = TEE): '' | 'hit' | 'off' {
    const I = this.g.input;
    this.me.hard = this.p; this.lie = lie;
    if (this.phase === 'ready') {
      this.left = max(0, this.left - dt);
      if (I.hit('Space')) { I.eat('Space'); this.phase = 'back'; this.hold = I.late('Space'); this.kit.broken = false; audio.hiss(760, 0.6, 0.05, 0.16, 0, 0.05, 'bandpass', 420); }
      return '';
    }
    if (this.phase === 'back') {
      this.hold += dt; this.p = power(this.hold);
      if (this.kit.broken || I.slipped('Space')) { this.ready(); return 'off'; }
      if (I.held('Space')) return '';
      // The hand let go a little before this frame. What it does counts from the moment it does it, at any frame rate.
      const late = I.late('Space'); this.hold = max(0, this.hold - late); this.p = power(this.hold);
      if (this.hold < 0.12) { this.ready(); return 'off'; } // only touched
      this.phase = 'down'; this.t = late - FALL; this.p0 = this.p; this.told = false; sound.swish(this.p, 1); this.seed = 1 + Math.floor(Math.random() * 2e9);
      return '';
    }
    if (this.phase === 'down') {
      this.t += dt;
      if (this.e === null && I.hit('Space')) { I.eat('Space'); this.e = this.t - I.late('Space'); }
      if (this.t < 0) return '';
      this.phase = 'gone'; this.open = this.e === null; this.gone = 0; this.from = [...at]; this.yaw = yaw; this.acc = this.t;
      this.make(this.e ?? 0);
      if (this.e !== null) this.crack();
      this.fly(0, field);
      return 'hit';
    }
    this.t += dt; this.gone += dt;
    if (this.open) {
      const tap = I.hit('Space');
      if (tap) I.eat('Space');
      if (tap || this.t > LATE) { // now one knows what kind of hit it was: the ball starts again and is as far as it was
        this.e = tap ? this.t - I.late('Space') : null; this.open = false; const t = this.shot!.t; this.make(this.e); while (this.shot!.t < t) step(this.shot!, field); this.crack();
      } else if (this.t > pure(lie.hard, this.p) && !this.told) { this.told = true; sound.strike('fat', this.club / 4); }
    }
    this.fly(dt, field);
    return '';
  }
  private crack() { if (this.told) return; this.told = true; sound.strike(this.how, this.club / 4); }
  private make(e: number | null) { this.shot = this.bag.strike(this.club, this.p0, e, this.from, this.yaw, this.lie, this.dice); }
  private fly(dt: number, f: Field) { const s = this.shot; if (!s) return; this.acc += dt; while (this.acc >= STEP) { this.acc -= STEP; if (s.state === 'fly') f.touch?.(s); step(s, f); } }
  /** Leave out a piece of the flight. */
  skip(seconds: number, f: Field) { const s = this.shot; if (s) for (let t = 0; t < seconds && s.state !== 'rest'; t += STEP) step(s, f); }

  /** Signs on the ground. `want` are the yards somebody asked for. */
  signs(dt: number, x: number, y: number, z: number, yaw: number, want = 0) {
    const d = this.phase === 'down' ? clamp(-this.t / FALL) : this.phase === 'gone' && this.gone < 0.5 ? 0 : -1, off = this.e === null ? null : this.e;
    // After a tap the ring stays where it was tapped, for a moment.
    const ring = off !== null && d >= 0 ? clamp(max(0, -off) / FALL) : d;
    this.meter.show(x, y, z, yaw, this.phase === 'ready' ? 0 : this.p, want, ring, off !== null && this.how === 'pure' ? 1 : ring >= 0 && ring < 0.06 ? 1 : 0, dt, this.phase !== 'gone' || this.gone < 0.55);
  }
  /** The body, standing at x, y, z and looking at the ball; `yaw` is where the ball should go. */
  body(dt: number, x: number, y: number, z: number, yaw: number, ball: V3, look: [number, number], mood: 'swing' | 'watch' | 'yes' | 'no' = 'swing') {
    const m = this.me, dx = ball[0] - x, dz = ball[2] - z, f = yaw - PI / 2;
    if (this.phase !== 'gone') { m.ball[0] = -sin(f) * dx - cos(f) * dz; m.ball[1] = ball[1] - y; m.ball[2] = cos(f) * dx - sin(f) * dz; }
    m.back = this.phase === 'back' ? min(1.12, this.p + 0.012 * sin(this.hold * 38) * clamp((this.hold - 1.05) * 3)) : this.phase === 'ready' ? 0 : min(1.12, this.p0);
    m.t = this.phase === 'down' || this.phase === 'gone' ? this.t : null; m.hard = this.phase === 'ready' ? 1 : this.p0 || this.p; m.look = look; m.pure = this.how === 'pure';
    m.show(dt, mood, x, y, z, f);
  }
  /** Where the feet belong for a ball at x, z. */
  stance(x: number, z: number, yaw: number): [number, number] { const [rx, rz] = this.me.reach(true), f = yaw - PI / 2; return [x + sin(f) * rx - cos(f) * rz, z + cos(f) * rx + sin(f) * rz]; }
  end() { this.ready(); this.keep = 1; this.meter.hide(); this.me.take('putter', null); this.kind = ''; this.mesh?.geometry.dispose(); this.mesh = null; }
}
