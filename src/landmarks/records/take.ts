import * as THREE from 'three';
import { audio } from '../../core/audio';
import { ANKLE, type Pose } from '../../game/avatar';
import type { Act, Game } from '../../game/game';
import { ease, E, VIEW } from '../shows/kit';
import type { Book } from './book';
import { record, title } from './disc';

const { sin, cos, min, max, atan2, hypot, exp, PI } = Math;
type V3 = [number, number, number];
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], near = (a: number, b: number) => atan2(sin(b - a), cos(b - a));
/** Seconds: the hands are on it, one stands with it, the dust goes, it is tilted to the light, over. */
export const GRAB = 0.62, UP = 1.45, BLOW = 2.05, TILT = 2.75, OVER = 6.4;
/** The needle goes down here, so that the first notes come with the light. */
const NEEDLE = 2.9;

/** What is picked up, by whom it was used until now, and what happens then. */
export interface Taking {
  n: number;
  /** Where it lies: its frame in the world, label up along y. */
  lies: THREE.Matrix4;
  /** The hands are on it: hide the one that lay there. */
  grab?: () => void;
  /** Over, however it ended. */
  done?: () => void;
  /** Where one stands for it. Left out, half a metre from it on the side one comes from. */
  from?: { x: number; z: number };
  /** 0 to 1, how dirty the job was. */
  dust?: number; color?: number;
}

const A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), X = new THREE.Vector3(), M = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion();
/** Somebody blows. */
export const breath = (v = 1) => { audio.hiss(1500, 0.5, 0.15 * v, 0.34, 0, 0.09, 'bandpass', 900); audio.hiss(4200, 0.7, 0.05 * v, 0.26, 0.03, 0.08); };
/** A needle finds the groove. */
export const needle = (v = 1) => { audio.tone(96, 0.16 * v, 0.09, 'sine', 0, 0.004, 60); audio.hiss(900, 0.8, 0.10 * v, 0.05, 0, 0.002); for (let i = 0; i < 7; i++) audio.hiss(2600 + Math.random() * 2600, 2, (0.02 + Math.random() * 0.05) * v, 0.012, 0.14 + i * 0.13 + Math.random() * 0.08, 0.001); };

/** Pick up a record with both hands, blow the dust off, turn it in the light and read the label. The song begins with that. It is the player's from the moment the hands are on it, also if somebody ends it early. */
export function takeRecord(g: Game, book: Book, o: Taking): Act {
  const P = g.player, W = g.world, at = A.setFromMatrixPosition(o.lies).clone(), dust = { value: o.dust ?? 0.8 }, { mesh, looks } = record(o.n, {}, { uDust: dust });
  const a0 = o.from ? atan2(o.from.x - at.x, o.from.z - at.z) : atan2(P.x - at.x, P.z - at.z), stand = o.from ?? { x: at.x + sin(a0) * 0.52, z: at.z + cos(a0) * 0.52 }, was = { x: P.x, z: P.z, yaw: P.yaw, pitch: P.pitch }, yaw = atan2(stand.x - at.x, stand.z - at.z);
  let t = 0, got = false, sung = false, over = false, blown = false;
  P.vx = P.vy = P.vz = 0; P.autoRun = false;
  mesh.matrixAutoUpdate = false; mesh.matrix.copy(o.lies); mesh.visible = false; g.stage.scene.add(mesh);
  // The gleam is held back until it is tilted, or there would be nothing left to come.
  const hold = () => { if (got) return; got = true; mesh.visible = true; o.grab?.(); audio.hiss(1900, 0.9, 0.10, 0.07, 0, 0.01); audio.tone(330, 0.03, 0.05, 'triangle', 0, 0.003, 240); book.take(o.n); };
  const sing = () => { if (sung) return; sung = true; needle(0.7); book.play(o.n); };
  const stop = () => { if (over) return; over = true; hold(); sing(); mesh.removeFromParent(); mesh.geometry.dispose(); g.rig.cut(); o.done?.(); };
  /** Height of the record over the feet, and how far one has to bend for it. */
  let high = 0.1, low = 1;
  const place = () => {
    const R = g.avatar.root; R.updateMatrixWorld(true);
    const s = ease(t, GRAB, UP), k = R.scale.x, far = g.stage.camera.aspect < 0.8 ? 0.55 : 0.47, turn = ease(t, TILT - 0.2, TILT + 0.7) * (1 - ease(t, OVER - 1.5, OVER - 0.7)), roll = turn * 0.42 * sin((t - TILT) * 2.1), tip = 0.16 * turn * cos((t - TILT) * 1.5);
    B.set(far, 1.37, 0); Y.set(-0.62 + tip, 0.78, roll * 0.8).normalize(); // toward the eyes
    Z.set(0, -1, 0).addScaledVector(Y, Y.y).normalize(); X.crossVectors(Y, Z);
    M.makeBasis(X, Y, Z); Q1.setFromRotationMatrix(M).premultiply(R.quaternion); B.applyMatrix4(R.matrixWorld); void k;
    Q0.setFromRotationMatrix(o.lies);
    // Up in an arc, toward the chest first.
    A.copy(at).lerp(B, s); A.y += 0.10 * sin(s * PI) * low; Q0.slerp(Q1, ease(t, GRAB + 0.1, UP + 0.1));
    X.setScalar(1); mesh.matrix.compose(A, Q0, X); mesh.matrixWorldNeedsUpdate = true;
  };
  const body = (): Pose => {
    const down = low * sin(PI / 2 * ease(t, 0, GRAB)) * (1 - ease(t, GRAB, UP)), s = ease(t, GRAB, UP), far = g.stage.camera.aspect < 0.8 ? 0.55 : 0.47, turn = ease(t, TILT - 0.2, TILT + 0.7) * (1 - ease(t, OVER - 1.5, OVER - 0.7)), roll = turn * 0.42 * sin((t - TILT) * 2.1), puff = ease(t, BLOW - 0.3, BLOW) * (1 - ease(t, BLOW + 0.25, BLOW + 0.6));
    const lift = 0.128 * sin(roll * 0.8), hand = (z: number): V3 => mix(mix([0.2, 1.0, z * 1.5], [0.5, high + 0.02, z], ease(t, 0.1, GRAB)), [far - 0.02, 1.345 - z * lift * 7, z], s);
    return {
      hip: [-0.16 * down, 0.9 - 0.42 * down, 0], lean: 0.05 + 0.62 * down + 0.10 * puff, twist: 0, look: 0.42 + 0.1 * down - 0.05 * puff, tilt: roll * 0.3,
      hands: [hand(0.135), hand(-0.135)], palm: [[-0.15, 0.25, -1], [-0.15, 0.25, 1]], tips: [[0.85, 0.5 - 0.6 * down, -0.1], [0.85, 0.5 - 0.6 * down, 0.1]], grip: [0.3, 0.3], thumb: [0.6, 0.6],
      feet: [[-0.14 * down - 0.02, ANKLE + 0.06 * down, 0.12], [0.12 * down + 0.02, ANKLE, -0.12]], toe: [-0.6 * down, 0],
    };
  };
  const act: Act = {
    title: 'A record', keys: [E('Put it away'), VIEW], why: 'Not with a record in your hands',
    update: (dt) => {
      t += dt;
      const s = ease(t, 0, 0.42);
      P.x = was.x + (stand.x - was.x) * s; P.z = was.z + (stand.z - was.z) * s; P.y = W.floor(P.x, P.z, P.y + 0.6).y; P.vx = P.vy = P.vz = 0; P.grounded = true;
      P.yaw = was.yaw + near(was.yaw, yaw) * ease(t, 0, 0.45);
      high = max(0.03, at.y - P.y); low = max(0, min(1, (1.0 - high) / 0.85));
      const down = low * ease(t, 0, GRAB) * (1 - ease(t, GRAB, UP)); P.eyeY = P.y + 1.66 - 0.44 * down;
      // From where it lay up to the hands, and there it stays.
      const see = atan2(high + 0.05 - (P.eyeY - P.y), 0.5); P.pitch = was.pitch + (see - was.pitch) * ease(t, 0, GRAB); if (t > GRAB) P.pitch = see + (-0.60 - see) * ease(t, GRAB, UP);
      if (t >= GRAB) hold();
      if (t > TILT) { act.title = title(o.n); act.note = o.n === 8 ? '33⅓, side B' : '33⅓, side A'; }
      if (!blown && t >= BLOW) { blown = true; breath(); const c = o.color ?? 0xb7a68c; g.avatar.root.updateMatrixWorld(true); for (let i = 0; i < 26; i++) { B.set(0.5 + Math.random() * 0.1, 1.38 + Math.random() * 0.05, (Math.random() - 0.5) * 0.24).applyMatrix4(g.avatar.root.matrixWorld); X.set(0.5 + Math.random() * 0.9, 0.05 + Math.random() * 0.35, (Math.random() - 0.5) * 0.7).applyQuaternion(g.avatar.root.quaternion); g.fx.add(B.x, B.y, B.z, X.x, X.y, X.z, 0.9 + Math.random() * 0.8, 0.02 + Math.random() * 0.03, c, 0.5 * dust.value + 0.1, 0.05, 0.12); } }
      if (blown) dust.value *= exp(-6 * dt);
      looks.uFlash.value = 0.55 * ease(t, TILT, TILT + 0.6) * (1 - ease(t, OVER - 1.4, OVER - 0.6));
      if (t >= NEEDLE) sing();
      if (t >= OVER || (t > GRAB && g.input.hit('KeyE'))) { g.input.eat('KeyE'); stop(); if (g.act === act) g.act = null; }
    },
    pose: (dt) => {
      const R = g.avatar.root; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, P.yaw + PI / 2, 0);
      g.avatar.update(dt, 'ride', 0, { pose: body() }); place();
    },
    // Close to the eyes for everybody: it is there to be read.
    view: (dt, cam) => {
      if (t < UP - 0.15 && !g.first) return false;
      const m = g.stage.zoom; void m; g.rig.first(P.x, P.eyeY, P.z, P.yaw, P.pitch);
      const how = g.under(dt, cam.position); place(); return how;
    },
    cancel: stop,
  };
  g.act = act;
  return act;
}
/** Is the player near enough for it, on foot and free? */
export const free = (g: Game) => !g.act && g.garage.walking && !g.player.swimming;
export const from = (g: Game, x: number, z: number) => hypot(g.player.x - x, g.player.z - z);
