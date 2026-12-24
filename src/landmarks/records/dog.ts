import * as THREE from 'three';
import { move } from '../../anim/moves';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { M, solid } from '../../game/art';
import type { Act, Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import type { Fauna } from '../animals';
import type { Draw } from '../animals/band';
import { FRAMES, LOOKS } from '../animals/kinds';
import { clamp, Critter, heading, turnBy } from '../animals/moves';
import { ease, E, VIEW } from '../shows/kit';
import type { Book } from './book';
import { record } from './disc';
import type { Glint } from './glint';
import { SPOTS } from './spots';
import { free, takeRecord } from './take';

/** Number 5: a brown dog called Juno has it. It gets thrown away every day, and every day she brings it back. The third time she has thought about it and fetches the right tool. */
const D = SPOTS.dog, { sin, cos, min, max, hypot, abs, PI, exp } = Math, MOUTH = 0.13, UP = new THREE.Vector3(0, 1, 0);
/** Backhand: from the other hip across the body, and flat out. t = 0 is where it leaves the hand. */
const FLING = move([
  { t: -0.9, hip: [0, 0.9, 0], cl: 4, R: [0.34, 1.04, 0.06], L: [0.05, 0.9, -0.26], rf: [0.08, 0.12, -10], lf: [-0.04, -0.12, 14], gR: 0.6, look: [0, 4] },
  { t: -0.4, hip: [-0.06, 0.85, -0.03], hy: 26, cy: 48, cl: 10, R: [0.16, 1.06, -0.36], L: [-0.12, 1.0, -0.30], rf: [0.14, 0.12, 4], lf: [-0.16, -0.12, 40], gR: 0.7, look: [0, 4] },
  { t: -0.1, hip: [0.05, 0.84, 0], hy: 0, cy: 8, cl: 12, R: [0.44, 1.10, -0.02], gR: 0.7, look: [0, 3] },
  { t: 0, hip: [0.09, 0.85, 0.01], hy: -10, cy: -14, cl: 11, R: [0.60, 1.14, 0.26], L: [-0.18, 0.98, -0.34], lf: [-0.16, -0.12, 30, 24], gR: 0.5, look: [0, 2] },
  { t: 0.3, hip: [0.12, 0.87, 0.01], hy: -20, cy: -36, cl: 8, R: [0.34, 1.26, 0.60], L: [-0.2, 0.95, -0.28], lf: [-0.16, -0.12, 18, 34], gR: 0.2, look: [0, 2] },
  { t: 0.85, hip: [0.02, 0.9, 0], cl: 3, R: [0.06, 0.88, 0.27], L: [0.05, 0.87, -0.26], lf: [0, -0.12, 6], gR: 0.25 },
]);
type Mind = 'idle' | 'come' | 'wait' | 'chase' | 'back' | 'tree' | 'behind' | 'bring';
type Thing = 'record' | 'frisbee';

export function juno(g: Game & { animals?: Fauna }, book: Book, glint: Glint) {
  const P = g.player, W = g.world; let on: { rec: THREE.Mesh; toy: THREE.Mesh; c: Critter; y: number } | null = null;
  let mind: Mind = 'idle', left = 0, t = 0, throws = 0, what: Thing = 'record', bow = 0, wuff = 2, leap = 0, caught = false, lost = 0, way = 0, told = false;
  /** Where the thing is: in her mouth, in the hand, in the air, or on the grass. */
  let at: 'mouth' | 'hand' | 'air' | 'grass' = 'mouth'; const pos = new THREE.Vector3(), vel = new THREE.Vector3(), aim = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), rec0 = new THREE.Vector3(); let spin = 0, bank = 0, lies = false;
  const ground = (x: number, z: number) => W.surface(x, z).y, mesh = () => (what === 'record' ? on!.rec : on!.toy), done = () => book.has(5);
  glint.add(5, () => (!on || done() ? null : lies ? [rec0.x, rec0.y + 0.03, rec0.z] : at === 'hand' ? null : [on.rec.position.x, on.rec.position.y + 0.02, on.rec.position.z]));
  /** Inside the dog run, with room to the fence. */
  const inside = (x: number, z: number, m = 0): [number, number] => [clamp(x, D.x0 + m, D.x1 - m), clamp(z, D.z0 + m, D.z1 - m)];
  const bark = (n = 1) => { const L = audio.near(on!.c.x, on!.c.z, 60) * 0.9; if (L < 0.01) return; for (let i = 0; i < n; i++) { audio.tone(330, 0.15 * L, 0.10, 'sawtooth', i * 0.24, 0.008, 190, [620, 1.1]); audio.hiss(700, 0.9, 0.12 * L, 0.07, i * 0.24, 0.006); } };

  g.sites.add({ id: 'records-dog', x: D.x, z: D.z, r: 130, build() {
    const y = ground(D.x, D.z), root = new THREE.Group(), F = new Shape(), n = 26, prof = [[0.137, -0.012], [0.139, 0.004], [0.128, 0.017], [0.09, 0.022], [0, 0.023]], p = (r: number, h: number, i: number) => { const a = (i / n) * PI * 2; return [cos(a) * r, h, sin(a) * r]; };
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const [r0, h0] = prof[j], [r1, h1] = prof[j + 1], c = j === 2 ? 0xe9a21e : 0xf6c02c; if (r1) { F.quad(p(r0, h0, i + 1), p(r0, h0, i), p(r1, h1, i), p(r1, h1, i + 1), c, M.GLOSS); F.quad(p(r0, h0 - 0.002, i), p(r0, h0 - 0.002, i + 1), p(r1, h1 - 0.003, i + 1), p(r1, h1 - 0.003, i), 0xc98a18); } else { F.tri(p(r0, h0, i + 1), p(r0, h0, i), [0, h1, 0], 0xf6c02c, M.GLOSS); F.tri(p(r0, h0 - 0.003, i), p(r0, h0 - 0.003, i + 1), [0, h1 - 0.003, 0], 0xc98a18); } }
    const toy = solid(F), { mesh: rec } = record(5, {}, { uDust: { value: 0.3 } }), c = new Critter(FRAMES.labrador, LOOKS.labrador + 2, 1.0); root.add(rec, toy); toy.visible = done(); rec.visible = !done();
    c.put(D.x, y, D.z, 1); mind = 'idle'; at = 'mouth'; what = done() ? 'frisbee' : 'record'; throws = 0; lies = false; left = 0;
    const s = (on = { rec, toy, c, y }), guest = { draw: (d: Draw) => { d.beast(c, 'labrador', ground(c.x, c.z), 0.8); } }; g.animals?.guests.push(guest);
    return { root, update: (dt, d) => { if (d < 120) step(dt); }, dispose: () => { const l = g.animals?.guests, i = l?.indexOf(guest) ?? -1; if (i >= 0) l!.splice(i, 1); if (on === s) on = null; } };
  } });

  /** She goes there at most this fast. Gives the metres that are left. */
  const go = (x: number, z: number, v: number, dt: number, near = 0.12) => {
    const c = on!.c, dx = x - c.x, dz = z - c.z, d = hypot(dx, dz), want = d < near ? 0 : min(v, 0.5 + d * 3.2), off = d < near ? 0 : abs(turnBy(c.yaw, heading(dx, dz)));
    if (d >= near) c.turn(heading(dx, dz), 3 + 5 * min(1, v / 5), dt); c.pace += ((off > 1.1 ? want * 0.25 : want) - c.pace) * (1 - exp(-6 * dt)); if (c.pace < 0.05) c.pace = 0;
    let nx = c.x - sin(c.yaw) * c.pace * dt, nz = c.z - cos(c.yaw) * c.pace * dt; const px = nx - P.x, pz = nz - P.z, q = hypot(px, pz); if (q < 0.62 && q > 0.01) { nx = P.x + (px / q) * 0.62; nz = P.z + (pz / q) * 0.62; } // around the player, not through
    const T = D.tree, tx = nx - T[0], tz = nz - T[1], tq = hypot(tx, tz); if (tq < 0.75 && tq > 0.01) { nx = T[0] + (tx / tq) * 0.75; nz = T[1] + (tz / tq) * 0.75; }
    [nx, nz] = inside(nx, nz); c.put(nx, ground(nx, nz), nz); return d;
  };
  const face = (x: number, z: number, dt: number) => { const c = on!.c; c.pace = max(0, c.pace - 9 * dt); if (abs(turnBy(c.yaw, heading(x - c.x, z - c.z))) > 0.2) c.turn(heading(x - c.x, z - c.z), 3.4, dt); };
  /** Down on the grass at a place. */
  const drop = (x: number, z: number) => { pos.set(x, ground(x, z) + W.snow(x, z) + 0.035, z); at = 'grass'; audio.hiss(900, 0.8, 0.07 * audio.near(x, z, 20), 0.05); };

  const step = (dt: number) => {
    const s = on!, c = s.c; if (!(dt > 0)) return; t += dt; left -= dt; wuff -= dt; bow += (0 - bow) * min(1, dt * 2.5); leap = max(0, leap - dt);
    const d = hypot(P.x - c.x, P.z - c.z), home = P.x > D.x0 - 1 && P.x < D.x1 + 1 && P.z > D.z0 - 1 && P.z < D.z1 + 1 && abs(P.y - s.y) < 2.5 && g.garage.walking; c.mood = 'stand'; c.mind = null; let wag = 1;
    if (mind === 'idle') {
      // Alone she trots round with it, puts herself down, and looks who comes.
      if (left < 0) { left = 3 + Math.random() * 5; way = Math.random() * 7; } const x = D.x + cos(way) * 6.5, z = D.z + sin(way) * 5.5, r = go(x, z, 1.9, dt, 0.5); if (r < 0.7) { c.mood = 'lie'; wag = 0.4; }
      if (home && d < 13 && !g.act) { mind = 'come'; if (!told && !done()) { told = true; bark(2); } }
    } else if (mind === 'come' || mind === 'back' || mind === 'bring') {
      // To the feet of whoever it is, a little to the side of where they look.
      const a = P.yaw, fx = P.x - sin(a) * 1.05 + cos(a) * 0.25, fz = P.z - cos(a) * 1.05 - sin(a) * 0.25, [x, z] = inside(fx, fz, 0.4), r = go(x, z, mind === 'come' ? 3.2 : 5.4, dt, 0.35);
      if (!home) { if ((lost += dt) > 3) { mind = 'idle'; lost = 0; } } else lost = 0;
      if (r < 0.55 && home && !g.act) {
        const n = mind; c.pace = 0; drop(c.x - sin(c.yaw) * 0.55, c.z - cos(c.yaw) * 0.55); left = 0.9; bow = 0; mind = 'wait';
        if (n === 'back' && what === 'record' && throws >= 3) { lies = true; rec0.copy(pos); mind = 'tree'; left = 9; bark(1); g.hud.say('She looks at the record. She looks at you. She has an idea.', 4); } else if (n === 'bring' && !book.get('frisbee')) { book.set('frisbee'); g.hud.say('That is the one for throwing.', 4); }
      }
    } else if (mind === 'wait') {
      // Back off, down in front, tail up: well?
      const a = heading(pos.x - P.x, pos.z - P.z), [x, z] = inside(pos.x - sin(a) * 1.7, pos.z - cos(a) * 1.7, 0.3); if (left > 0 && hypot(x - c.x, z - c.z) > 0.4) go(x, z, 1.6, dt, 0.3); else face(P.x, P.z, dt);
      c.mind = heading(P.x - c.x, P.z - c.z); if (left < -0.2) { const k = (t * 0.45) % 1; bow = k < 0.55 ? min(1, bow + dt * 6) : bow; } if (wuff < 0 && left < -1.5) { wuff = 4 + Math.random() * 5; bark(1); }
      if (at === 'grass' && (!home || d > 9) && !g.act) { if (hypot(c.x - pos.x, c.z - pos.z) > 0.6) go(pos.x, pos.z, 3, dt, 0.5); else { at = 'mouth'; mind = home ? 'come' : 'idle'; } }
    } else if (mind === 'chase') {
      if (at === 'air') {
        // She runs to where it will be, and jumps when it is low enough.
        const k = min(1.1, 0.25 + hypot(pos.x - c.x, pos.z - c.z) / 11), [x, z] = inside(pos.x + vel.x * k, pos.z + vel.z * k), r = go(x, z, 8.2, dt, 0.2); c.mind = heading(pos.x - c.x, pos.z - c.z); void r;
        const q = hypot(pos.x - (c.x - sin(c.yaw) * 0.5), pos.z - (c.z - cos(c.yaw) * 0.5)), h = pos.y - c.y; if (q < 1.15 && h < 1.35 && t - thrown > 0.7) { caught = h > 0.35; if (caught) leap = 0.45; at = 'mouth'; mind = 'back'; audio.tone(420, 0.09 * audio.near(c.x, c.z, 45), 0.04, 'triangle', 0, 0.001, 240); audio.hiss(1500, 1.2, 0.12 * audio.near(c.x, c.z, 45), 0.03); }
      } else if (go(pos.x, pos.z, 7, dt, 0.5) < 0.6) { at = 'mouth'; mind = 'back'; }
    } else if (mind === 'tree') {
      // Behind the tree, as seen from the player.
      const [tx, tz] = D.tree, a = Math.atan2(tz - P.z, tx - P.x), r = go(tx + cos(a) * 1.05, tz + sin(a) * 1.05, 6, dt, 0.4); if (r < 0.5 || left < 0) { mind = 'behind'; left = 1.7; }
    } else if (mind === 'behind') { c.mood = 'dig'; c.pace = 0; if (audio.on && Math.random() < dt * 9) audio.hiss(700, 0.7, 0.10 * audio.near(c.x, c.z, 40), 0.06); if (left < 0) { what = 'frisbee'; on!.toy.visible = true; at = 'mouth'; mind = 'bring'; bark(1); } }
    // The air: a disc that carries, slows down, and falls off to the left in the end.
    if (at === 'air') { const v = hypot(vel.x, vel.z), l = min(1, (v / 10.5) ** 2); vel.y += (-9.8 + 9.4 * l) * dt; const dr = exp(-0.42 * dt); vel.x *= dr; vel.z *= dr; vel.y *= exp(-1.1 * dt); const turn = 0.32 * (1 - l) * dt, x = vel.x; vel.x = x * cos(turn) + vel.z * sin(turn); vel.z = vel.z * cos(turn) - x * sin(turn); pos.addScaledVector(vel, dt); [pos.x, pos.z] = inside(pos.x, pos.z, 0.6); bank += (0.28 * (1 - l) - bank) * min(1, dt * 2); spin -= dt * 26; const y = ground(pos.x, pos.z) + W.snow(pos.x, pos.z) + 0.03; if (pos.y < y) { pos.y = y; at = 'grass'; audio.hiss(800, 0.8, 0.10 * audio.near(pos.x, pos.z, 40), 0.08); } }
    const j = leap > 0 ? sin((1 - leap / 0.45) * PI) * 0.62 : 0; if (j) c.put(c.x, c.y + j, c.z);
    c.also = { tail: 0.45 + 0.2 * bow, tyaw: 0.5 * wag * sin(t * (6 + 6 * (d < 5 ? 1 : 0))), ...(bow > 0.05 && mind === 'wait' ? { sho: 0.62 * bow, hip: 0, pitch: -0.42 * bow, neck: 0.5 * bow, head: 0.35 * bow, ff: 0.35 * bow } : {}), ...(at === 'mouth' ? { jaw: 0.16, neck: 0.12 } : {}), ...(j ? { pitch: 0.5, neck: 0.5 } : {}) };
    c.live(dt, 0); show();
  };
  let thrown = 0;
  const show = () => {
    const s = on!, c = s.c, m = mesh();
    if (at === 'mouth') { const B = c.body, k = B.k, [mx, my] = k.mouth; B.P.at(k.head, mx + MOUTH, my - 0.012, 0); m.position.set(c.x + B.P.x, c.y + B.P.y, c.z + B.P.z); B.P.way(k.head, 0, 1, 0); V.set(B.P.x, B.P.y, B.P.z).normalize(); m.quaternion.setFromUnitVectors(UP, V); } else if (at === 'air') { m.position.copy(pos); V.set(-vel.z, 0, vel.x).normalize(); Q.setFromAxisAngle(V.cross(UP).normalize(), bank); m.quaternion.setFromAxisAngle(UP, spin).premultiply(Q); } else if (at === 'grass') { m.position.copy(pos); m.rotation.set(0.05, spin, 0.04); }
    if (lies && !done()) { s.rec.position.copy(rec0); s.rec.rotation.set(0.05, 0.8, 0.03); s.rec.visible = true; }
  };

  /** Hold to swing, let go to throw. */
  const fling = () => {
    let hold = -1, power = 0, T = -0.9, off = false, over = false, end = 0; at = 'hand'; P.vx = P.vz = 0; P.autoRun = false; audio.play('mount', 0.35);
    const stop = () => { if (over) return; over = true; if (at === 'hand') { drop(P.x - sin(P.yaw) * 0.7, P.z - cos(P.yaw) * 0.7); mind = 'wait'; left = 0.5; } };
    const act: Act = {
      title: what === 'record' ? 'Juno\u2019s record' : 'Frisbee', keys: [], easy: true, music: 'walk',
      update: (dt) => {
        P.vx = P.vy = P.vz = 0; const I = g.input; P.yaw += ((I.held('ArrowLeft') || I.held('KeyA') ? 1 : 0) - (I.held('ArrowRight') || I.held('KeyD') ? 1 : 0)) * 1.6 * dt; P.pitch = clamp(P.pitch, -0.5, 0.4);
        if (off) { T = min(0.85, T + dt); end += dt; act.keys = [VIEW]; act.note = ''; if (end > 0.75) { over = true; if (g.act === act) g.act = null; } return; }
        act.note = hold >= 0 ? 'Let go' : g.hud.how('Hold Space, let go to throw', 'Hold Throw, then let go'); act.keys = [key('Space', 'Space', 'Throw'), key('KeyA', 'A', 'Left'), key('KeyD', 'D', 'Right'), E('Put it down'), VIEW];
        if (hold < 0) { T += (-0.9 - T) * min(1, dt * 8); if (I.hit('Space')) { I.eat('Space'); hold = 0; } else if (I.hit('KeyE')) { I.eat('KeyE'); stop(); if (g.act === act) g.act = null; } return; }
        hold += dt; power = ease(hold, 0, 0.8); if (T < -0.4) T = min(-0.4, T + dt * 1.6);
        if (!I.held('Space')) { if (I.slipped('Space')) { hold = -1; return; } off = true; T = -0.32; const v = 7.8 + 3.9 * power, up = 0.13 + clamp(P.pitch, -0.1, 0.35) * 0.45; aim.set(-sin(P.yaw) * v, v * up, -cos(P.yaw) * v); audio.hiss(1100, 0.7, 0.10 + 0.08 * power, 0.24, 0.02, 0.05, 'bandpass', 480); }
      },
      pose: (dt) => {
        const A = g.avatar, R = A.root; R.visible = true; R.position.set(P.x, P.y, P.z); R.rotation.set(0, P.yaw + PI / 2, 0); A.update(dt, 'ride', 0, { motion: { motion: FLING, t: FLING.at(T) } });
        if (at !== 'hand' || !on) return; R.updateMatrixWorld(true); const h = A.hand(0); h.updateWorldMatrix(true, false); pos.set(0.02, -0.10, -0.01).applyMatrix4(h.matrixWorld); V.set(cos(0.5) * 0.115, 0.01, -sin(0.5) * 0.115).applyQuaternion(R.quaternion); if (T < -0.2) V.set(0.06, 0.01, -0.11).applyQuaternion(R.quaternion); pos.add(V); mesh().position.copy(pos); mesh().quaternion.copy(R.quaternion);
        if (off && T >= 0) { at = 'air'; vel.copy(aim); bank = -0.06; spin = 0; thrown = t; mind = 'chase'; throws++; caught = false; bark(1); }
      },
      cancel: stop,
    };
    g.act = act;
  };
  g.each.push(() => {
    if (!on || !free(g)) return;
    if (lies && !done()) { const d = hypot(P.x - rec0.x, P.z - rec0.z); if (d < 1.9) g.prompts.offer({ label: 'Take the record', dist: d * 0.4, act: () => { const r = on?.rec; takeRecord(g, book, { n: 5, lies: new THREE.Matrix4().makeRotationY(0.8).setPosition(rec0), dust: 0.55, color: 0x7f9a56, grab: () => { lies = false; if (r) r.visible = false; } }); } }); }
    if (mind === 'wait' && at === 'grass') { const d = hypot(P.x - pos.x, P.z - pos.z); if (d < 2) g.prompts.offer({ label: 'Throw it', dist: d * 0.6 + 0.3, act: fling }); }
  });
}
