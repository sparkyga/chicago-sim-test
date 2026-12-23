import * as THREE from 'three';
import { audio } from '../core/audio';
import type { Input } from '../core/input';
import { Prompts } from '../core/prompts';
import type { Store } from '../core/save';
import type { Settings } from '../core/settings';
import { Rig } from '../player/camera';
import { EYE, HEIGHT, Player, RADIUS } from '../player/player';
import { Fx } from '../render/fx';
import { U } from '../render/materials';
import type { Stage } from '../render/stage';
import type { Hud } from '../ui/hud';
import type { World } from '../world/world';
import { Avatar } from './avatar';
import { Garage } from './garage';
import { VEHICLES } from './vehicles';

const DIGITS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'];
const MPH = 2.23694, FT = 3.28084;

/** Everything that happens in the world each frame. */
export class Game {
  readonly player: Player;
  readonly avatar: Avatar;
  readonly garage: Garage;
  readonly rig: Rig;
  readonly prompts = new Prompts();
  readonly fx = new Fx();
  settled = false;
  /** Seconds since the mouse last moved the view. */
  private still = 0;
  private faceYaw = 0;
  private eye = new THREE.Vector3();

  constructor(readonly world: World, readonly stage: Stage, readonly input: Input, readonly hud: Hud, readonly settings: Settings, readonly store: Store) {
    this.player = new Player(world);
    this.avatar = new Avatar(store.data.look);
    this.rig = new Rig(stage.camera, world);
    stage.scene.add(this.avatar.root, this.fx.points, this.fx.foam.mesh);
    this.garage = new Garage(world, stage.scene, this.player, this.avatar, this.fx, {
      say: (t) => hud.say(t),
      unlocked: (d) => (d.hunt ? store.data.door : store.data.xp >= d.xp),
      busy: () => null,
    });
  }

  /** Walking and riding remember their own view. */
  private get cam(): 'foot' | 'ride' { return this.garage.walking ? 'foot' : 'ride'; }
  get first() { return this.store.data.camera[this.cam] === 'first'; }

  /** Put the player down somewhere. Nothing follows. */
  arrive(x: number, z: number, yaw = this.player.yaw, pitch = 0) {
    this.garage.forget();
    this.player.place(x, z, yaw);
    this.player.pitch = pitch;
    this.faceYaw = yaw;
    this.rig.cut();
  }

  /** Nearest open spot at street level. */
  unstick() {
    const P = this.player, W = this.world;
    if (this.garage.riding && !this.garage.leave(true)) return;
    for (let r = 0; r < 60; r += 1.5) for (let i = 0; i < (r ? 16 : 1); i++) {
      const a = i * 0.3927, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, s = W.surface(x, z);
      if (s.water || !W.inPlay(x, z) || W.collision.blocked(x, z, s.y + 0.1, s.y + HEIGHT) || W.ceiling(x, z, s.y + 0.5) < s.y + 40) continue;
      const p = W.collision.resolve(x, z, s.y, s.y + HEIGHT, RADIUS + 0.1, 0.4);
      if (p.hx || p.hz) continue;
      P.place(x, z); this.rig.cut(); this.hud.say('Moved to open ground'); audio.play('pop');
      return;
    }
    this.hud.say('No open ground close by. Try the map.');
  }

  frame(dt: number) {
    const { player: P, world: W, input, garage: G, settings, hud } = this;
    U.uTime.value += dt;
    W.update(P.x, P.z);
    const [mx, my] = input.look(), zoom = input.held('KeyZ'), s = 0.0021 * settings.sensitivity * (zoom ? 0.35 : 1);
    P.yaw -= mx * s;
    P.pitch = Math.max(-1.5, Math.min(1.5, P.pitch + (settings.invertY ? my : -my) * s));
    this.still = mx || my ? 0 : this.still + dt;
    if (input.hit('F3') || input.hit('Backquote')) hud.toggleDebug();
    if (!this.settled || !input.active) { this.view(dt, zoom); return; }

    DIGITS.forEach((k, i) => { if (input.hit(k)) { G.summon(VEHICLES[i].id); this.rig.cut(); } });
    if (input.hit('KeyV')) { const k = this.cam, c = this.store.data.camera; c[k] = c[k] === 'first' ? 'third' : 'first'; this.store.touch(); }
    if (input.hit('KeyR')) this.unstick();
    if (input.hit('KeyX')) { P.autoRun = !P.autoRun; hud.say(P.autoRun ? 'Auto-walk on. X or S to stop.' : 'Auto-walk off', 2); }
    if (G.riding && input.hit('KeyE')) { input.eat('KeyE'); G.leave(); }

    G.update(dt, input, this.prompts, Math.hypot(...this.stage.conditions.wind));
    if (G.walking) P.update(dt, input);
    G.steps(dt);
    this.prompts.update(dt, input);
    hud.setPrompt(this.prompts.current, this.prompts.progress);
    this.pose(dt);
    this.view(dt, zoom);
    this.fx.update(dt, this.stage.renderer.domElement.height);
    this.status();
  }

  /** Place and animate the avatar. */
  private pose(dt: number) {
    const { player: P, garage: G, avatar: A } = this, v = G.riding ? G.current! : null, pack = v?.def.kind === 'pack', R = A.root;
    A.root.visible = true;
    if (v && !pack) {
      const seat = v.riderPose();
      A.root.visible = !!seat && v.age > 0.1;
      if (seat) {
        R.position.copy(v.model.root.position); R.quaternion.copy(v.model.root.quaternion);
        A.update(dt, 'ride', 0, { pose: seat });
      }
      this.faceYaw = v.yaw;
      return;
    }
    const sp = Math.hypot(P.vx, P.vz), aim = this.first || (pack && !v!.grounded) ? P.yaw : sp > 0.4 ? Math.atan2(-P.vx, -P.vz) : this.faceYaw;
    let d = (aim - this.faceYaw) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
    this.faceYaw += d * (1 - Math.exp(-12 * dt));
    R.position.set(P.x, P.y + (this.first ? 0 : P.eyeY - P.y - EYE), P.z);
    R.rotation.set(0, this.faceYaw + Math.PI / 2, 0);
    const gait = pack && !v!.grounded ? 'fly' : P.swimming ? 'swim' : P.grounded || P.vy > -2 && P.vy <= 0 ? 'stand' : 'air';
    A.update(dt, gait, sp, { vy: P.vy, look: this.first ? 0 : Math.max(-0.5, Math.min(0.5, P.pitch * 0.5)) });
  }

  private view(dt: number, zoom: boolean) {
    const { player: P, garage: G, rig, stage } = this, v = G.riding ? G.current! : null, pack = v?.def.kind === 'pack', first = this.first;
    if (v && !pack && v.def.kind !== 'air' && this.still > 1.3 && Math.abs(v.speed) > 2) {
      // Ease the view back behind the vehicle once the mouse has rested.
      let d = (v.yaw + (v.speed < 0 ? Math.PI : 0) - P.yaw) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
      const k = 1 - Math.exp(-2.2 * dt);
      P.yaw += d * k; P.pitch += ((first ? -0.05 : -0.17) - P.pitch) * k * 0.6;
    }
    const fast = Math.min(1, Math.hypot(P.vx, P.vz) / 45) * (v ? 14 : 4), want = zoom ? 24 - this.settings.fov : fast;
    if (Math.abs(stage.zoom - want) > 0.05) { stage.zoom += (want - stage.zoom) * (1 - Math.exp(-9 * dt)); stage.lens(); }
    this.avatar.ghost(first ? (v && !pack ? 'limbs' : 'all') : rig.dist && rig.dist < 0.9 ? 'all' : 'none');
    this.hud.dot(first || (pack && !v!.grounded) || zoom);
    if (first) {
      if (v && !pack) {
        this.eye.set(...v.def.eye).applyQuaternion(v.model.root.quaternion).add(v.model.root.position);
        rig.first(this.eye.x, this.eye.y, this.eye.z, P.yaw, P.pitch, v.def.kind === 'ground' ? -v.roll * 0.35 : -v.roll * 0.6);
      } else rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch);
    } else if (v && !pack) rig.third(dt, v.x, v.y + v.def.cam[1], v.z, P.yaw, P.pitch, v.def.cam[0]);
    else rig.third(dt, P.x, P.eyeY - EYE + 1.55, P.z, P.yaw, P.pitch, pack ? 4.8 : 3.4, 0.32);
  }

  private status() {
    const { garage: G, player: P, hud } = this, v = G.riding ? G.current! : null;
    if (!v) { hud.setRide(null); return; }
    const d = v.def, air = d.kind === 'air' || d.kind === 'pack', keys: [string, string][] = [['E', d.kind === 'pack' ? 'Put away' : 'Get off']];
    if (air) keys.push(['Space', 'Up'], ['C', 'Down']); else if (d.jump) keys.push(['Space', 'Hop']); else if (d.kind === 'ground') keys.push(['Space', 'Brake']);
    keys.push(['V', 'View'], ['H', d.horn === 'bell' ? 'Bell' : 'Horn']);
    hud.setRide({ name: d.name, speed: Math.hypot(P.vx, P.vz) * MPH, altitude: air ? Math.max(0, v.y - this.world.surface(v.x, v.z).y) * FT : null, capped: v.capped, keys });
  }
}
