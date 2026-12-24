import * as THREE from 'three';
import { audio } from '../core/audio';
import { key, type Input, type Key } from '../core/input';
import type { Rig } from '../player/camera';
import type { Player } from '../player/player';
import type { Fx } from '../render/fx';
import { Smoke, Streaks } from '../render/smoke';
import type { World } from '../world/world';
import { MID, SPAN, V, type News } from './flight';
import { Floats } from './floats';
import { TIP } from './seaplane';
import type { Drive, Vehicle } from './vehicles';

const PI = Math.PI, clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), wrap = (a: number) => { a %= PI * 2; return a > PI ? a - PI * 2 : a < -PI ? a + PI * 2 : a; }, ease = (r: number, dt: number) => 1 - Math.exp(-r * dt);
/** A dead zone, then a quick rise. */
const thumb = (v: number, dead: number) => (Math.abs(v) < dead ? 0 : Math.sign(v) * Math.min(1, ((Math.abs(v) - dead) / (1 - dead)) * 1.25));
/** The view looks this far below the path, so that the plane does not hide what it flies to. */
const TILT = -0.07;
/** The mark for where it goes is this many metres ahead: right for the next gate, not for the horizon. */
const FAR = 170;
const OUCH = ['That building was here first.', 'The wall did not move.', 'Planes go around those.', 'Bent nothing. Somebody waved from a window.'];

/** What flies the plane, for the list of keys on the screen: on a phone what needs a button, because the thumb turns and climbs; with a controller the names of its buttons. */
export function controls(touch: boolean, pad: boolean, trick = 'Trick', wet = false): Key[] {
  if (wet) return [pad ? key('Stick', 'Left stick up', 'Take off') : key('KeyW', 'W', 'Take off')];
  if (touch) return [key('KeyQ', 'Q', 'Trick'), key('KeyS', 'S', 'Slower')];
  if (pad) return [key('Space', 'A', trick), key('KeyC', 'B', 'Down, land'), key('Fast', 'RT', 'Faster'), key('Slow', 'LT', 'Slower')];
  return [key('Space', 'Space', 'Up'), key('KeyC', 'C', 'Down, land'), key('KeyQ', 'Q', trick)];
}

export interface Steering { /** The mouse steers. */ mouse: boolean; invert: boolean }

/** Hands, eyes and ears of whoever flies the seaplane: turns keys, mouse, thumbs and sticks into wishes, places the camera, and makes spray, smoke and sound.
 *  With the mouse it flies where one looks. With keys, a thumb or a controller one asks for a turn or a climb, and the view follows. */
export class Pilot {
  /** Where the camera looks without the free look on top. */
  private yaw = 0; private pitch = TILT; private roll = 0; private side = 0; private lift = 0; private rest = 9;
  private set: [number, number] = [NaN, 0];
  private dist = 11; private rise = 0; private stay = 0;
  private smoke = new Smoke(); private streaks = new Streaks();
  private spray = 0; private told = 0; private hint = 0; private floats: Floats;
  private lean = 0; private press = 0; private sway = 0;
  private held = new THREE.Quaternion(); private want = new THREE.Quaternion(); private q = new THREE.Quaternion(); private m = new THREE.Matrix4(); private a = new THREE.Vector3(); private b = new THREE.Vector3(); private c = new THREE.Vector3(); private o = new THREE.Vector3();
  /** Everything that happens to the plane, for whoever counts. */
  readonly onNews: ((n: News, v: Vehicle) => void)[] = [];

  constructor(private world: World, private scene: THREE.Object3D, private fx: Fx, private say: (t: string) => void) { this.floats = new Floats(scene, fx); }

  /** The mouse has the plane right now. */
  private aiming(v: Vehicle) { const f = v.flight!; return !v.grounded && (f.aimYaw !== null || f.aimPitch !== null); }

  /** Where on the screen the plane is going, -1 to 1 from the middle to the edges, once the camera stands: where the mouse sent it, or where it flies to. */
  mark(v: Vehicle, cam: THREE.PerspectiveCamera): [number, number] | null {
    const f = v.flight!;
    if (v.grounded || f.trick?.kind === 'loop' || Math.cos(v.pitch) < 0.2) return null;
    const yaw = f.aimYaw ?? v.yaw + f.turn * 0.35, up = f.aimPitch ?? Math.atan2(v.vy, Math.hypot(v.vx, v.vz)), c = Math.cos(up), p = this.a.set(v.x - Math.sin(yaw) * c * FAR, v.y + MID + Math.sin(up) * FAR, v.z - Math.cos(yaw) * c * FAR);
    cam.updateMatrixWorld();
    p.applyMatrix4(cam.matrixWorldInverse);
    if (p.z > -1) return null;
    p.applyMatrix4(cam.projectionMatrix);
    return Math.abs(p.x) < 0.98 && Math.abs(p.y) < 0.98 ? [p.x, p.y] : null;
  }

  /** What the player wants, and the view turned by the mouse. */
  read(dt: number, I: Input, P: Player, v: Vehicle, o: Steering): Drive {
    const f = v.flight!, pad = I.padded && !I.touch, loose = I.touch || pad || !o.mouse;
    if (f.fresh || Number.isNaN(this.set[0])) { f.fresh = false; this.yaw = v.yaw; this.pitch = TILT; this.side = this.lift = this.roll = 0; this.set = [P.yaw, P.pitch]; this.rest = 9; this.held.identity(); this.cut = true; }
    const dy = wrap(P.yaw - this.set[0]), dp = P.pitch - this.set[1], moved = Math.abs(dy) + Math.abs(dp) > 1e-5;
    this.rest = moved ? 0 : this.rest + dt;
    if (moved) { if (loose || f.trick) { this.side = clamp(this.side + dy, -2.8, 2.8); this.lift = clamp(this.lift + dp, -1.1, 1.1); } else { this.yaw += dy; this.pitch += dp; } }
    // Fingers and sticks look around; once they rest the view swings back.
    if (this.rest > (v.grounded && Math.abs(f.v) < 3 ? 6 : 0.9)) { const k = ease(3.2, dt); this.side -= this.side * k; this.lift -= this.lift * k; }
    const on = (c: string) => (I.held(c) ? 1 : 0), [sx, sy] = I.touch ? I.stick : pad ? I.sticks : [0, 0], x = thumb(sx, 0.1), y = thumb(sy, 0.16), wet = v.grounded;
    let fwd = on('KeyW') - on('KeyS'), up = pad ? (I.trigger(1) > 0.5 ? -1 : 0) : on('Space') - on('KeyC');
    const side = clamp(on('KeyA') + on('ArrowLeft') - on('KeyD') - on('ArrowRight') - x, -1, 1), boost = I.held('ShiftLeft', 'ShiftRight') || (pad && I.trigger(7) > 0.35);
    if (wet) fwd += y + on('ArrowUp') - on('ArrowDown'); else up += (o.invert ? -y : y) + on('ArrowUp') - on('ArrowDown');
    if (pad && I.trigger(6) > 0.35) fwd = -1;
    if (fwd < -0.4) P.autoRun = false;
    if (P.autoRun && fwd <= 0) fwd = 1;
    if (I.active && I.hit('KeyH')) { f.smoke = !f.smoke; audio.play('click'); }
    return { fwd: clamp(fwd, -1, 1), side, up: clamp(up, -1, 1), boost, jump: false, brake: false, yaw: P.yaw, look: loose ? null : moved ? [dy, dp] : [0, 0], trick: I.held('KeyQ') || (pad && I.trigger(0) > 0.5) };
  }
  private cut = false;

  /** Turn the view after the plane has moved. */
  follow(dt: number, P: Player, v: Vehicle, calm: boolean) {
    const f = v.flight!, T = f.trick, loop = T?.kind === 'loop';
    if (f.aimYaw !== null && !T) this.yaw += wrap(f.aimYaw - this.yaw) * ease(9, dt);
    else if (!loop) { const d = wrap(v.yaw - this.yaw), k = d * ease(v.grounded ? 3 : 9, dt); this.yaw += clamp(k, -3.2 * dt, 3.2 * dt); }
    // Coming out of a loop the other way round the path points backwards for a moment: look level until it is right.
    const path = Math.cos(v.pitch) > 0.2 && !loop ? clamp(v.pitch, -0.9, 0.7) : loop ? 0.16 * Math.sin(v.pitch) : 0;
    const to = f.aimPitch !== null && !T ? f.aimPitch + TILT : v.grounded ? -0.1 : path * 0.8 + TILT;
    if (!(v.grounded && f.aimYaw !== null && f.aimPitch !== null)) this.pitch += (to - this.pitch) * ease(f.aimPitch !== null && !T ? 9 : 3.6, dt);
    this.roll += ((T || v.grounded || calm ? 0 : clamp(wrap(v.roll) * 0.25, -0.3, 0.3)) - this.roll) * ease(4.5, dt);
    P.yaw = wrap(this.yaw + this.side); P.pitch = clamp(this.pitch + this.lift, -1.5, 1.5);
    this.set = [P.yaw, P.pitch];
    // Speed pulls the camera back, braking lets it catch up.
    const far = (v.grounded ? 10.5 : 11.5 + clamp((f.v - 40) / 28, -0.3, 1) * 3) + (loop ? 7 : 0);
    this.dist += (far - this.dist) * ease(1.8, dt);
    this.rise += ((v.grounded ? 2.9 : 3.9) - this.rise) * ease(2.5, dt);
  }

  /** Metres the camera goes down to get under a bridge. */
  private duck = 0;
  /** From behind. On a phone held upright from further away, or the wings would fill the picture. Under a bridge it ducks together with the plane, and begins to in time. */
  third(dt: number, rig: Rig, v: Vehicle, P: Player, aspect: number) {
    if (this.cut) { rig.cut(); this.cut = false; this.dist = 10.5; this.rise = 2.9; this.duck = 0; }
    const k = 1 + 0.4 * clamp((1 - aspect) / 0.5, 0, 1);
    const D = this.dist * k, y = v.y + this.rise * (0.6 + 0.4 * k), sn = Math.sin(v.yaw), cs = Math.cos(v.yaw);
    let roof = Infinity;
    if (v.flight!.over < 14) for (const d of [-D - 1.5, -D / 2, 0, 12, 24]) roof = Math.min(roof, this.world.ceiling(v.x - sn * d, v.z - cs * d, v.y + 2.2));
    const low = clamp(y + Math.max(0, -Math.sin(P.pitch)) * D + 1.1 - roof, 0, this.rise);
    this.duck += (low - this.duck) * ease(low > this.duck ? 11 : 2.6, dt);
    rig.third(dt, v.x, y - this.duck, v.z, P.yaw, P.pitch, D, 0, -this.roll);
  }

  /** From the seat. Rolls and loops go all the way round; in turns the horizon leans a little less than the wings. */
  first(dt: number, rig: Rig, cam: THREE.PerspectiveCamera, v: Vehicle, P: Player) {
    const f = v.flight!, R = v.model.root, T = f.trick;
    // The head is not screwed to the seat: pulling presses it down, a roll leaves it a little behind.
    const press = v.grounded ? 0 : f.load, tip = clamp(-wrap(v.roll - this.lean) * 0.09, -0.07, 0.07);
    this.lean = v.roll; this.press += (press - this.press) * ease(6, dt); this.sway += (tip * 9 - this.sway) * ease(7, dt);
    this.o.set(v.def.eye[0] - this.press * 0.02, v.def.eye[1] - this.press * 0.045, clamp(this.sway, -0.06, 0.06)).applyQuaternion(R.quaternion).add(R.position);
    this.a.set(1, 0, 0).applyQuaternion(R.quaternion); this.b.set(0, 1, 0).applyQuaternion(R.quaternion);
    const aim = this.aiming(v) || (v.grounded && f.aimYaw !== null);
    if (aim) { const cp = Math.cos(P.pitch); this.a.set(-Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp); }
    if (!T && Math.cos(v.pitch) > 0) this.b.lerp(this.c.set(0, 1, 0), 0.35).normalize();
    this.m.lookAt(this.c.set(0, 0, 0), this.a, this.b); this.want.setFromRotationMatrix(this.m);
    if (!aim) this.want.multiply(this.q.setFromAxisAngle(this.c.set(0, 1, 0), this.side)).multiply(this.q.setFromAxisAngle(this.c.set(1, 0, 0), this.lift - 0.06));
    if (this.held.w === 1 || !dt) this.held.copy(this.want); else this.held.slerp(this.want, ease(aim ? 40 : 16, dt));
    rig.first(this.o.x, this.o.y, this.o.z, P.yaw, P.pitch);
    cam.quaternion.copy(this.held);
    this.cut = true;
  }

  /** Smoke hangs around after the plane is gone. */
  always(dt: number, h: number, wind: [number, number]) { this.floats.rest(dt); if (this.smoke.alive || this.smoke.points.parent) { this.smoke.update(dt, h, wind); if (!this.smoke.alive && !this.busy) this.smoke.points.removeFromParent(); } this.busy = false; }
  private busy = false;
  /** Got off, or it is gone. */
  done() { this.set[0] = NaN; this.streaks.mesh.removeFromParent(); this.smoke.to(0, 0, 0, false); }

  /** Spray, smoke, sounds and remarks for what has just happened. */
  effects(dt: number, v: Vehicle, cam: THREE.Vector3) {
    const f = v.flight!, fx = this.fx, r = () => Math.random() - 0.5, R = v.model.root;
    this.told = Math.max(0, this.told - dt); this.hint = Math.max(0, this.hint - dt); this.stay = Math.max(0, this.stay - dt);
    for (const n of f.news.splice(0)) {
      for (const g of this.onNews) g(n, v);
      const k = Math.min(1, n.n);
      if (n.what === 'splash' || (n.what === 'skip' && f.wet) || (n.what === 'down' && f.wet)) {
        const big = n.what === 'splash' ? 1 : n.what === 'down' ? 0.5 : 0.35 + k * 0.4, y = this.world.surface(v.x, v.z).y;
        if (this.stay <= 0 || big === 1) { audio.play('splash', 0.35 + big * 0.6); this.stay = 0.16; }
        this.floats.hit(big);
        for (const s of [1.16, -1.16]) { const [x, z] = v.forward(0.4, s); fx.foam.add(x, y + 0.05, z, 0.9 + big, 2.4 * big + 1, 1.6, 0.8); for (let i = 0; i < 5 * big; i++) fx.add(x + r(), y + 0.4, z + r(), v.vx * 0.6 + r() * 4, 1 + big * 2 * Math.random(), v.vz * 0.6 + r() * 4, 0.9, 0.5 + 0.5 * big, 0xf2f9fb, 0.2, 1.8, 3); }
      } else if (n.what === 'thump' || (n.what === 'skip' && !f.wet) || (n.what === 'down' && !f.wet)) { audio.play('land', 0.5 + k * 0.5); fx.burst(v.x, v.y + 0.2, v.z, 8, 3, { color: 0xcfc7b8, alpha: 0.4, life: 0.7, size: 0.4, grow: 1.4, fall: 0, up: 0.5 }); }
      else if (n.what === 'wall') { if (k > 0.35 && !this.told) { this.told = 14; this.say(OUCH[Math.floor(Math.random() * OUCH.length)]); } }
      else if (n.what === 'stall') { if (!this.hint) { this.hint = 40; this.say('Too slow to climb. It sags until it has its speed back.'); } }
    }
    // Where the tips are, for the streaks of a hard turn.
    if (!this.streaks.mesh.parent) this.scene.add(this.streaks.mesh);
    const tip = (k: number): [number, number, number] => { this.a.set(TIP[0], TIP[1], k * SPAN).applyQuaternion(R.quaternion).add(R.position); return [this.a.x, this.a.y, this.a.z]; };
    this.streaks.add(dt, [tip(1), tip(-1)], v.grounded ? 0 : clamp((f.load - 0.62) / 0.35, 0, 1), cam);
    if (f.smoke) this.busy = true;
    if (f.smoke && !this.smoke.points.parent) this.scene.add(this.smoke.points);
    this.a.set(-1.2, MID - 0.55, 0).applyQuaternion(R.quaternion).add(R.position);
    this.smoke.to(this.a.x, this.a.y, this.a.z, f.smoke && Math.abs(f.v) > 4);
    // Water: wakes and sheets from the floats, and the mist that the wing tips lift off it on a low pass.
    this.floats.update(dt, v, f.wet ? this.world.surface(v.x, v.z).y : 0, v.grounded && f.wet, !v.grounded && f.wet ? clamp(1.1 - f.over / 4, 0, 1) * clamp((f.v - 30) / 16, 0, 1) : 0);
    if ((this.spray += dt) < 0.03) return;
    this.spray = 0;
    if (v.grounded && !f.wet && Math.abs(f.v) > 5) { const [x, z] = v.forward(-1.5, r() * 2.4); fx.add(x, v.y + 0.1, z, r(), 0.9, r(), 0.8, 0.3, 0xdccfae, 0.3, 0.9, 1); }
  }

  sounds(v: Vehicle | null) {
    const f = v?.flight, on = !!f && v!.live, s = f ? Math.min(1, Math.abs(f.v) / V.boost) : 0, t = v?.throttle ?? 0;
    // Pulling makes the engine labour, a dive lets it scream a little.
    audio.loop('prop', on ? 0.13 + 0.12 * t + 0.05 * f!.load : 0, on ? 0.62 + 0.55 * t + 0.3 * s - 0.1 * f!.load + (v!.grounded ? 0 : clamp(-v!.vy / 60, -0.05, 0.16)) : 1);
    if (!on) return;
    audio.loop('water', v!.grounded && f!.wet ? 0.03 + 0.26 * s * 2 : 0, 0.8 + 0.5 * s);
  }
}
