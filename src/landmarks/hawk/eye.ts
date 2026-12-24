import * as THREE from 'three';
import { on, type Block } from './block';
import { spotAt, within } from './places';
import type { Round } from './round';
import { wrap } from './legs';

/** The camera of Ballhawk. It stays behind the figure and looks at the ballpark, so that the keys keep their meaning: it turns slowly and only so far.
 *  While a ball is up it tips until figure and ball are both in the picture. When the ball will come down behind the figure it does not turn round but backs off,
 *  so that the ring lies in the foreground. Just before the end it comes down to the ring. */
const { hypot, min, max, atan2, sin, cos, exp, PI } = Math, D = PI / 180;
/** Degrees a second it turns at most, and how far from its first direction, on a wide screen and on an upright phone. */
const TURN = 60 * D, WIDE = 50 * D, TALL = 75 * D;
const clamp = (v: number, a: number, b: number) => min(b, max(a, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;

export class Eye {
  /** Which way it looks; the keys go by it. */
  yaw = 0; pitch = 0; fov = 66;
  private dist = 3.6; private up = 1.95; private vd = 0; private vp = 0; private vf = 0; private vu = 0; private lift = 0;
  /** Seconds since the round began to be seen; and the way in from the first picture. */
  private t = 0; private fresh = true; private front = 0;
  /** What the mouse, or the other stick, has turned it by for the moment. */
  off = 0; tip = 0; rest = 9;
  readonly at = new THREE.Vector3();
  private block!: Block;
  constructor(private base: number) { this.yaw = base; }
  /** Begin the next picture without a glide. */
  cut() { this.fresh = true; }

  begin(base: number) { this.base = this.yaw = base; this.t = 0; this.off = this.tip = 0; this.cut(); }

  /** Turned by hand: it goes along, and comes back when nobody turns it any more. */
  turn(dx: number, dy: number, dt: number) {
    this.rest = dx || dy ? 0 : this.rest + dt;
    this.off = clamp(this.off + dx, -0.9, 0.9); this.tip = clamp(this.tip + dy, -0.45, 0.45);
    if (this.rest > 0.7) { const k = exp(-2.4 * dt); this.off *= k; this.tip *= k; }
  }

  private clear(x: number, y: number, z: number) { return !this.block.shuts(x, y, z); }
  /** Swing a number to where it should be: quickly, without a jolt and without swinging past it. */
  private glide(v: number, speed: number, to: number, w: number, dt: number): [number, number] { const x = w * dt, k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = v - to, q = (speed + w * d) * dt; return [to + (d + q) * k, (speed - w * q) * k]; }

  /** Through the figure's own eyes, which follow the ball: `neck` is where its neck is in the world. The keys go by the way one looks, so whoever has to go back presses back. */
  private eyes(dt: number, R: Round, cam: THREE.PerspectiveCamera, neck: THREE.Vector3, seen: boolean) {
    const { me, phase } = R, tall = cam.aspect < 0.9, b = R.ball, toward = (x: number, z: number) => atan2(me.x - x, me.z - z), at = this.at; let to = this.base, tip = 7 * D, lens = tall ? 80 : 66;
    if (phase === 'throw') { to = toward(R.place.bat[0], R.place.bat[2]); tip = 17 * D; } else if (phase === 'mine') { to = this.yaw; tip = -34 * D; lens = tall ? 66 : 56; } else if (b && (phase === 'loose' || (phase === 'air' && !R.hit!.dud))) {
      // The ball in the upper half of the picture, so that some of the street is left below it.
      const d = hypot(b.x - me.x, b.z - me.z), e = atan2(b.y - neck.y - 0.17, max(0.4, d)); to = d > 1.2 ? toward(b.x, b.z) : this.yaw; tip = phase === 'loose' ? max(e, -52 * D) + 9 * D : seen ? min(e, 78 * D) - (tall ? 16 : 11) * D * soft(6 * D, 30 * D, e) : max(9 * D, e * 0.5);
    }
    const turn = wrap(to - this.yaw); this.yaw = this.fresh ? to : wrap(this.yaw + clamp(turn * min(1, 5 * dt), -2.2 * TURN * dt, 2.2 * TURN * dt));
    const yaw = this.yaw + this.off, k = this.fresh ? 1 : 1 - exp(-(me.free ? 24 : 40) * dt);
    goal.set(neck.x - sin(yaw) * 0.13, neck.y + 0.17, neck.z - cos(yaw) * 0.13); if (this.fresh) at.copy(goal); else at.lerp(goal, k);
    if (this.fresh) { this.pitch = tip; this.fov = lens; this.vp = this.vf = 0; } else { [this.pitch, this.vp] = this.glide(this.pitch, this.vp, tip, 7, dt); [this.fov, this.vf] = this.glide(this.fov, this.vf, lens, 5, dt); }
    this.fresh = false; cam.position.copy(at); cam.rotation.set(clamp(this.pitch + this.tip, -1.45, 1.45), yaw, 0);
    return this.fov;
  }

  /** `neck` is given for the view through the eyes of the figure. Gives the lens in degrees. */
  look(dt: number, R: Round, cam: THREE.PerspectiveCamera, neck: THREE.Vector3 | null, seen: boolean) {
    if (neck) { this.t += dt; this.block = R.block; this.front = 0; return this.eyes(dt, R, cam, neck, seen); }
    const { me, phase } = R, tall = cam.aspect < 0.9, b = R.ball, spot = R.grab?.spot ?? null, left = R.left, flying = phase === 'air' && !!b && !R.hit!.dud, ring = R.grab && left < R.grab.rules.ring;
    this.t += dt; this.block = R.block;
    if (phase === 'mine') { this.face(R, cam); return this.fov; } if (this.front) { this.front = 0; this.fresh = true; }

    // ---- which way ----
    let to = this.base;
    const toward = (x: number, z: number) => atan2(me.x - x, me.z - z), F = R.face, side = me.x * F.rx + me.z * F.rz, park = !!R.place.park;
    if (phase === 'throw') to = toward(R.place.bat[0], R.place.bat[2]);
    else if (flying && spot) {
      const d = hypot(spot.x - me.x, spot.z - me.z), ball = toward(b.x, b.z), there = d > 2.5 ? toward(spot.x, spot.z) : ball, k = ring ? (tall ? 1 : park ? 0.9 : 0.6) : 0;
      to = ball + wrap(there - ball) * k * soft(2, 6, d);
    } else if (phase === 'loose' && b) { if (hypot(b.x - me.x, b.z - me.z) > 1.6) to = toward(b.x, b.z); else to = this.yaw; } else to = toward(...spotAt(F, F.end + 7, mix(side, F.mid, 0.25)));
    const most = phase === 'loose' ? PI : tall || park ? TALL : WIDE;
    to = this.base + clamp(wrap(to - this.base), -most, most);
    const turn = wrap(to - this.yaw);
    if (this.fresh && phase !== 'air' && phase !== 'loose') this.yaw = to; else this.yaw = wrap(this.yaw + clamp(turn * min(1, (ring ? 7 : 3.2) * dt), -TURN * dt, TURN * dt));

    // ---- from where ----
    const yaw = this.yaw + this.off, fx = -sin(yaw), fz = -cos(yaw), aim = flying && ring && spot ? spot : phase === 'loose' && b ? b : null;
    // For a ball high above it sinks and steps back, or feet, ring and ball would not fit into one picture. What lies behind the figure has to come in front of the camera.
    const steep = flying && seen ? soft(26 * D, 58 * D, this.rise) : 0, near_ = 3.6 + 1.3 * steep;
    let far = near_;
    if (aim) { // back until it is before the camera; on an upright screen, which sees little to the sides, also for what lies beside the figure
      const ahead = (aim.x - me.x) * fx + (aim.z - me.z) * fz, aside = Math.abs((aim.x - me.x) * cos(yaw) - (aim.z - me.z) * sin(yaw));
      far = clamp(max(3.6 - ahead, tall ? 1.25 * aside - 0.5 * ahead : park ? 1.05 * aside - 0.6 * ahead : 0), near_, park ? 17 : tall ? 12 : 9.5);
    }
    if (phase === 'throw') far = 3.9;
    [this.dist, this.vd] = this.fresh ? [far, 0] : this.glide(this.dist, this.vd, far, 5, dt);
    const y0 = me.y; this.lift = this.fresh ? y0 : this.lift + (y0 - this.lift) * (1 - exp(-9 * dt));
    const high = 1.95 + 0.28 * max(0, this.dist - near_), behind = this.block.cars.some((c) => [0.6, 1.3, 2, 2.7].some((q) => on(c, me.x - fx * q, me.z - fz * q, 0.1))), wantUp = (phase === 'throw' ? 1.6 : mix(high, 1.2, steep * soft(0.25, 0.7, left))) + (behind ? 0.9 : 0); // over a car one looks
    [this.up, this.vu] = this.fresh ? [wantUp, 0] : this.glide(this.up, this.vu, wantUp, 5, dt);
    const at = this.at;
    {
      // Never inside one of our own houses, and over a car; a wall right behind lets it rise over the head instead.
      const hx = me.x + cos(yaw) * 0.25, hz = me.z - sin(yaw) * 0.25, hy = this.lift + 1.5;
      const free = (x: number, z: number) => { for (let q = 0.6; q <= this.dist + 0.25; q += 0.15) if (this.block.shuts(x - fx * q, hy + ((this.lift + this.up - hy) * q) / this.dist, z - fz * q, false)) return max(0.9, q - 0.45); return this.dist; };
      // What it would run into a quarter of a second from now counts already: it comes closer in time, and never at a jump.
      const want = min(free(hx, hz), free(hx + me.vx * 0.25, hz + me.vz * 0.25)); this.room = this.fresh ? want : want < this.room ? max(want, this.room - 14 * dt) : min(want, this.room + 6 * dt);
      const d = min(this.room, this.dist);
      const near = 1 - d / this.dist, X = hx - fx * d, Z = hz - fz * d, Y = mix(hy, this.lift + this.up, d / this.dist) + near * 0.9;
      // Out of the gap between two houses: a step to the side, a small one on an upright screen, or the figure would be gone.
      const bad = (s: number) => this.block.narrow(X + cos(yaw) * s, Y, Z - sin(yaw) * s);
      let side = 0; if (bad(0)) for (const s of tall ? [0.5, -0.5] : [0.6, -0.6, 1.2, -1.2, 1.8, -1.8]) if (Math.abs(s) < 0.55 * d && !bad(s)) { side = s; break; } // no wider than the picture is at the figure
      this.shift = this.fresh ? side : this.shift + (side - this.shift) * (1 - exp(-7 * dt));
      at.set(X + cos(yaw) * this.shift, Y, Z - sin(yaw) * this.shift);
      // Over the roof of a car it rises, as it does everything, at a speed.
      let roof = 0; for (const c of this.block.cars) if (on(c, at.x, at.z, 0.6)) roof = max(roof, c.top + 0.4 - at.y);
      this.lid = this.fresh ? roof : this.lid + clamp(roof - this.lid, -5 * dt, 9 * dt); at.y += this.lid;
    }

    // ---- how high, and how wide ----
    const el = (x: number, y: number, z: number) => { const f = (x - at.x) * fx + (z - at.z) * fz, h = hypot(x - at.x, z - at.z); return atan2(y - at.y, f > 0.3 ? h : max(0.3, h * 0.4)); };
    const feet = el(me.x, this.lift, me.z), ball = b && (flying || phase === 'loose') ? el(b.x, b.y, b.z) : 0; this.rise = ball;
    const lens = tall ? 88 : 78; let lo = feet * 0.8, hi = lo + 60 * D;
    if (phase === 'throw') { lo = R.place.park ? -22 * D : -9 * D; hi = R.place.park ? 34 * D : 46 * D; } else if (flying && spot) {
      // Figure below, ball above. In the last moments the ring counts, and the ball comes back into the picture by itself.
      const e = seen ? ball : max(20 * D, ball * 0.6), down = soft(0.95, 0.35, left), r = el(spot.x, spot.y - spot.up, spot.z), low = min(feet, r) - 4 * D;
      // Once the ring is there it stays in the picture, whatever becomes of the ball.
      const l1 = ring ? low : lo, h0 = min(l1 + lens * D, max(l1 + 56 * D, e + 5 * D)), l0 = ring ? l1 : max(l1, e + 5 * D - lens * D);
      lo = mix(l0, low, down); hi = mix(h0, low + 64 * D, down);
    } else if (phase === 'loose') { lo = min(feet, ball) - 5 * D; hi = lo + 58 * D; }
    // And as wide as it takes to have the ring in it, too.
    let wide = 0; if (flying && ring && spot) { const f = (spot.x - at.x) * fx + (spot.z - at.z) * fz, r = (spot.x - at.x) * cos(yaw) - (spot.z - at.z) * sin(yaw); wide = (2 * atan2(Math.tan(min(Math.abs(atan2(r, max(0.5, f))) + 6 * D, 60 * D)), cam.aspect)) / D; }
    const fov = clamp(max((hi - lo) / D, wide), 56, lens), pitch = (hi + lo) / 2 + this.tip, quick = left < 0.9 ? 9 : 6.5;
    if (this.fresh) { this.pitch = pitch; this.fov = fov; this.vp = this.vf = 0; } else { [this.pitch, this.vp] = this.glide(this.pitch, this.vp, pitch, quick, dt); [this.fov, this.vf] = this.glide(this.fov, this.vf, fov, 5, dt); }
    this.fresh = false;
    cam.position.copy(at); cam.rotation.set(clamp(this.pitch, -1.45, 1.45), yaw, 0);
    // The first picture of a round looks at the street from behind and above, and sinks to the figure.
    const k = 1 - soft(0.5, 2.6, this.t);
    if (k > 0) { let d = 12; while (d > 4 && !R.place.field.some((q) => within(q, me.x - F.fx * d, me.z - F.fz * d))) d--; // not out of somebody's living room
      from.set(me.x - F.fx * d + F.rx, this.lift + 3.6, me.z - F.fz * d + F.rz); let q = 1; while (q > 0.2 && !this.clear(mix(at.x, from.x, q), mix(at.y, from.y, q), mix(at.z, from.z, q))) q -= 0.1; cam.position.lerp(from, k * q); cam.rotation.x -= 0.05 * k; }
    return this.fov;
  }
  private rise = 0; private shift = 0;
  /** How far back there is room for it. */
  private room = 3.6;
  /** How much higher it is because of a car below it. */
  private lid = 0;

  /** Whoever has it is looked at from the front for a second. */
  private face(R: Round, cam: THREE.PerspectiveCamera) {
    const { me } = R, tall = cam.aspect < 0.9, low = me.doing === 'dive' || (me.doing === 'up' && me.t < 0.5) || me.doing === 'fish';
    if (!this.front) {
      // The first side from which nothing is in the way.
      const y = me.y + (low ? 0.9 : 1.5), d = tall ? 3.9 : 3.1; let best = 0.45, far = 0;
      for (const a of [0.45, -0.45, 0.9, -0.9, 0.1, 1.4, -1.4, 2, -2, 2.7]) { let q = 0.5; while (q < d + 0.3 && this.clear(me.x - sin(me.yaw + a) * q, y, me.z - cos(me.yaw + a) * q) && !this.block.pole(me.x - sin(me.yaw + a) * q, me.z - cos(me.yaw + a) * q, y) && !R.mates.some((m) => hypot(m.x - me.x + sin(me.yaw + a) * q, m.z - me.z + cos(me.yaw + a) * q) < 0.9)) q += 0.2; if (q > far + 0.3) { far = q; best = a; } if (q >= d) break; }
      this.front = best || 0.01; this.side = me.yaw + best; this.reach = min(d, max(1.3, far - 0.4));
    }
    const k = soft(0, 1, R.since), a = this.side + 0.10 * k, r = this.reach - 0.25 * k, h = low ? 0.55 : 1.35;
    cam.position.set(me.x - sin(a) * r, me.y + h, me.z - cos(a) * r); this.at.copy(cam.position);
    goal.set(me.x, me.y + (low ? 0.45 : 1.32), me.z); cam.lookAt(goal);
    this.fov = tall ? 46 : 42; this.fresh = true;
  }
  private side = 0; private reach = 3;
}
const from = new THREE.Vector3(), goal = new THREE.Vector3();
