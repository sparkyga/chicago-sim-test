import * as THREE from 'three';
import { audio } from '../../core/audio';
import { M, paint, solid } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { People, WEAR, type Person } from '../../render/people';
import { DOING, Sketch } from '../../anim/modes';
import { Shape } from '../../world/build/shape';

/** Places that are known for something: the buoy on the reef, and the paddler who comes by the floating gardens in the canal. */

export const REEF: [number, number] = [3000, -600], MILE: [number, number] = [-150, 1484], HOOK: [number, number] = [2441, 578], WALK: [number, number] = [1553, 318];
export type Spot = 'reef' | 'mile' | 'hook' | 'walk';
const { sin, cos, hypot, min, max, PI, random } = Math;
/** Metres around the buoy in which the lake trout stand. */
export const SHOAL = 25;
export function spotAt(x: number, z: number): Spot | undefined { const d = (p: [number, number]) => hypot(x - p[0], z - p[1]); return d(REEF) < SHOAL + 12 ? 'reef' : d(MILE) < 70 ? 'mile' : d(HOOK) < 60 ? 'hook' : d(WALK) < 45 ? 'walk' : undefined; }

/** A steel can with a cage, a bell that rings when it rocks, and a light that flashes every four seconds. From the shore one sees the light at night. */
function reef(g: Game) {
  const [x, z] = REEF;
  g.sites.add({ id: 'reef', x, z, r: 1700, build: () => {
    const y = g.world.surface(x, z).y, S = new Shape(), R = 0xc4322a, D = 0x8e231d, T = 0x3a4045;
    S.cyl(0, 0, -0.5, 0.75, 1.02, 1.02, 22, R, M.GLOSS); S.cyl(0, 0, 0.75, 0.95, 1.02, 0.55, 22, D); S.tube(Array.from({ length: 23 }, (_, i) => [cos(i * 0.2856) * 1.05, 0.36, sin(i * 0.2856) * 1.05]), Array(23).fill(0.05), 5, 0x2b3034, 0, false);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4, p = (r: number, h: number) => [cos(a) * r, h, sin(a) * r], q = (r: number, h: number) => [cos(a + PI / 2) * r, h, sin(a + PI / 2) * r]; S.tube([p(0.72, 0.9), p(0.34, 2.75)], [0.035, 0.03], 6, T); S.tube([p(0.56, 1.65), q(0.56, 1.65)], [0.022, 0.022], 5, T); S.tube([p(0.42, 2.35), q(0.42, 2.35)], [0.022, 0.022], 5, T); S.tube([p(0.64, 1.28), q(0.49, 2.0)], [0.013, 0.013], 4, T); }
    S.cyl(0, 0, 2.75, 2.8, 0.4, 0.4, 16, T); S.cyl(0, 0, 2.8, 2.86, 0.11, 0.11, 12, 0xd9dcde); S.cyl(0, 0, 2.86, 3.06, 0.1, 0.1, 14, 0xff5a3c, M.LAMP); S.cyl(0, 0, 3.06, 3.12, 0.12, 0.03, 12, T);
    // The bell with its four clappers.
    S.cyl(0, 0, 1.62, 1.68, 0.29, 0.285, 18, 0x9a7a36, M.GLOSS); S.cyl(0, 0, 1.68, 1.9, 0.27, 0.17, 18, 0xa8883f, M.GLOSS); S.cyl(0, 0, 1.9, 1.98, 0.17, 0.05, 18, 0x9a7a36, M.GLOSS); S.cyl(0, 0, 1.98, 2.35, 0.025, 0.025, 6, T);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 1.1; S.tube([[cos(a) * 0.36, 2.3, sin(a) * 0.36], [cos(a) * 0.35, 1.72, sin(a) * 0.35]], [0.01, 0.01], 4, T); S.ball(cos(a) * 0.345, 1.7, sin(a) * 0.345, 0.05, 0.05, 0.05, 8, 0x2b3034); }
    for (const a of [0.2, 2.3, 4.4]) S.ball(cos(a) * 0.97, 0.05, sin(a) * 0.97, 0.12, 0.2, 0.12, 6, 0x6b7a4a); // weed at the water line
    const m = solid(S), root = new THREE.Group(), map = paint(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.18, '#ff9a80'); q.addColorStop(0.5, '#ff4a2a55'); q.addColorStop(1, '#ff300000'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    root.position.set(x, y, z); root.add(m, glow);
    const B = new Builder(x, y, z); B.post(0, 0, 1.15, -1, 2.8);
    let t = 0, tilt = 0, was = 0, bell = 0;
    return { root, solids: B.solids, update: (dt, dist) => {
      t += dt;
      const c = g.stage.conditions, w = min(1, hypot(...c.wind) / 11), a = 0.045 + 0.13 * w, night = U.uNight.value;
      m.visible = dist < 900;
      tilt = a * (sin(t * 0.9) + 0.55 * sin(t * 1.43 + 1)); m.rotation.set(tilt * 0.8, 0.2 * sin(t * 0.11), a * sin(t * 0.77 + 2)); m.position.y = 0.06 * sin(t * 0.8) * (0.4 + w);
      const on = t % 4 < 0.45 ? sin(((t % 4) / 0.45) * PI) : 0; glow.position.set(0, 2.95, 0); glow.material.opacity = on * (0.25 + 0.75 * night); glow.visible = on > 0.02; glow.scale.setScalar(max(0.9, g.stage.camera.position.distanceTo(root.position) * 0.0075) * (0.7 + 0.3 * on));
      // It rings when it has swung far enough and turns back.
      bell -= dt;
      const v = tilt - was; was = tilt;
      if (dist < 260 && bell <= 0 && Math.abs(tilt) > a * 0.75 && Math.abs(v) < a * 0.35 * dt) { bell = 1.1 + 1.6 * random(); const l = audio.near(x, z, 260); for (const [f, k, d] of [[523, 0.17, 2.6], [1245, 0.08, 1.5], [1911, 0.045, 0.8], [262, 0.07, 2.2]]) audio.tone(f * (1 + 0.004 * random()), k * l, d, 'sine', 0, 0.003); audio.hiss(3200, 1.5, 0.05 * l, 0.03, 0, 0.001); }
    }, dispose: () => { map.dispose(); glow.material.dispose(); } };
  } });
}

// ------------------------------------------------------------------ the paddler --
/** One end of the way through the canal and the other. */
const WAY: [[number, number], [number, number]] = [[-229, 1384], [-96, 1596]], SPEED = 1.75, STROKE = 1.55;
const S = new Sketch();
/** Sitting in a kayak: legs ahead, both hands on the paddle, which dips left and right. `up` 0 to 1: the right hand waves. */
const paddling = (up: () => number) => (t: number) => {
  S.rest(); DOING.sit(S, t, 0.3, 0);
  const p = S.p, k = up(), a = sin((t / STROKE) * 2 * PI) * (1 - k), h = 0.75;
  S.hip(-0.12, 0.3, 0); p.lean = 0.1; p.twist = 0.3 * a; p.look = 0.05;
  S.foot(0, 0.82, 0.2, 0.11, -0.5, 0.1).foot(1, 0.82, 0.2, -0.11, -0.5, 0.1);
  S.hand(0, 0.3 + (0.02 - 0.3) * k, h - 0.13 * a + 0.72 * k, 0.33 + 0.12 * k + 0.1 * k * sin(t * 9)).hand(1, 0.3, h + 0.13 * a, -0.33);
  if (k > 0.4) S.palm(0, 1, 0, 0).tips(0, 0, 1, 0.1); else S.bar(0, 0, -0.35 * a, 1); S.bar(1, 0, -0.35 * a, 1);
  p.grip[0] = 0.95 - 0.8 * k; p.grip[1] = 0.95;
  return p;
};
function paddler(g: Game) {
  const [[ax, az], [bx, bz]] = WAY, long = hypot(bx - ax, bz - az);
  g.sites.add({ id: 'paddler', x: (ax + bx) / 2, z: (az + bz) / 2, r: 210, build: () => {
    const H = new Shape(), Y = 0xf2b632, B = 0x1f6f8a, n = 13, at = (i: number) => -2.35 + (4.7 * i) / (n - 1), wide = (i: number) => 0.31 * Math.sqrt(max(0.004, 1 - (at(i) / 2.4) ** 2)) ** 1.25;
    H.tube(Array.from({ length: n }, (_, i) => [at(i), 0.09 + 0.1 * (at(i) / 2.35) ** 4, 0]), Array.from({ length: n }, (_, i): [number, number] => [0.17 * (wide(i) / 0.31) + 0.015, wide(i)]), 12, Y, M.GLOSS);
    H.ball(-0.05, 0.24, 0, 0.46, 0.035, 0.25, 14, 0x17252f); H.tube(Array.from({ length: 17 }, (_, i) => [-0.05 + cos(i * 0.3927) * 0.46, 0.255, sin(i * 0.3927) * 0.25]), Array(17).fill(0.018), 5, B, 0, false);
    H.cyl(1.95, 0, 0.24, 0.3, 0.025, 0.025, 8, 0xfff1c8, M.LAMP); // a light, for the long evenings
    const Q = new Shape(); Q.tube([[0, 0, -1.02], [0, 0, 1.02]], [0.014, 0.014], 7, 0x2b3034); for (const s of [1, -1]) Q.ball(0, 0, s * 1.2, s > 0 ? 0.085 : 0.018, s > 0 ? 0.018 : 0.085, 0.23, 9, 0xf26b21, M.GLOSS);
    const boat = new THREE.Group(), hull = solid(H), oar = solid(Q), root = new THREE.Group(), people = new People(1, 90, 30);
    boat.add(hull, oar); root.add(boat, people.root);
    let u = random() * long, to: 1 | -1 = random() < 0.5 ? 1 : -1, wait = 0, up = 0, drip = 0, greeted = 0;
    const who: Person = people.add({ x: 0, y: 0, z: 0, yaw: 0, mode: 'sit', pose: paddling(() => up), scale: 0.98, folk: { skin: 0xc98f66, hair: 0x3a2417, top: 0xd8412f, low: 0x2b3034, accent: 0xf2b632, wear: WEAR.vest | WEAR.cap } });
    return { root, update: (dt) => {
      const P = g.player;
      if (wait > 0) { wait -= dt; boat.visible = false; who.hidden = true; people.update(g.stage.camera.position); return; }
      boat.visible = true; who.hidden = false;
      const x = ax + ((bx - ax) * u) / long, z = az + ((bz - az) * u) / long, near = hypot(P.x - x, P.z - z), t = performance.now() / 1000;
      // Out of the way of a boat or a swimmer, and slower past somebody with a line in the water.
      const free = near > 5 || P.y > 1; u += to * (free ? SPEED * (near < 24 ? 0.75 : 1) * (0.86 + 0.14 * sin((t / STROKE) * 4 * PI)) : 0) * dt;
      if (u < 0 || u > long) { to = -to as 1 | -1; u = min(long, max(0, u)); wait = 45 + 60 * random(); greeted = 0; }
      if (near < 22 && !greeted) greeted = 0.01;
      if (greeted > 0 && greeted < 3.2) greeted += dt;
      up += ((greeted > 0 && greeted < 2.6 ? 1 : 0) - up) * (1 - Math.exp(-7 * dt));
      const yaw = Math.atan2(-(bx - ax) * to, -(bz - az) * to), y = g.world.surface(x, z).y, side = -1.6 * to, px = x + cos(yaw) * side, pz = z - sin(yaw) * side, roll = 0.02 * sin((t / STROKE) * 2 * PI), h = 0.02 * sin(t * 1.1);
      boat.position.set(px, y - 0.05 + h, pz); boat.rotation.set(0, yaw + PI / 2, 0); boat.rotateX(roll);
      who.x = px; who.z = pz; who.y = y - 0.03 + h - 0.1; who.yaw = yaw; who.look = near < 26 ? { x: P.x, y: P.y + 1.5, z: P.z } : null;
      const a = sin((t / STROKE) * 2 * PI) * (1 - up); oar.position.set(0.3, 0.665 - 0.08 * up, 0); oar.rotation.set(0.36 * a, 0, 0);
      if ((drip -= dt) <= 0 && Math.abs(a) > 0.9) { drip = 0.6; const s = a > 0 ? 1 : -1, wx = px + cos(yaw) * 1.05 * s - sin(yaw) * 0.3, wz = pz - sin(yaw) * 1.05 * s - cos(yaw) * 0.3; g.fx.foam.add(wx, y + 0.02, wz, 0.12, 0.7, 0.4, 0.4); audio.hiss(900, 0.7, 0.1 * audio.near(wx, wz, 40), 0.18, 0, 0.05, 'bandpass', 500); }
      people.update(g.stage.camera.position);
    } };
  } });
}

export function places(g: Game) { reef(g); paddler(g); }
