// Somebody who walks beside the man from the lamp, for tests/sim/walk.sim.mjs and tests/tools/making/walk.cjs. `s` has frame(dt), player, garage, world and quests.
import { builder } from '../../src/landmarks/musicbox/plan';
import { face } from '../../src/landmarks/walk/route';

const B = builder();
/** `pace` metres a second, `lamp` what the flashlight does. Goes straight, as on rails, because walls and trees are the business of other suites. Ends when `until` says so. */
export function follow(s, T, o = {}) {
  const { pace = 2.2, most = 420, lamp = () => true, until = () => false, log = [], tell, near = 3.6, step = 1 / 30 } = o, P = s.player; let last = log.at(-1)?.[1] ?? '', x = P.x, z = P.z;
  for (let time = 0; time < most; time += step) {
    const m = T.man, a = T.M.at, o3 = [0, 0, 0]; a.put(m.S, 0, 0.8, o3);
    let tx, tz, lx = o3[0], lz = o3[2];
    if (T.now === 'inside' || (a.mode === 'room' && T.M.show)) { const X = a.mode === 'room' ? m.S + a.off - 0.6 : 2.5, w = B.world(Math.min(15.0, Math.max(2.5, X)), 0, 3.3); tx = w[0]; tz = w[2]; if (T.now === 'inside') [lx, , lz] = B.world(6, 0, 1); }
    else if (T.now === 'row' || T.now === 'two') { const w = T.now === 'two' ? B.world(15.4, 0, 3.2) : B.world(x > B.world(17.6, 0, 2.4)[0] ? 22.2 : 18, 0, x > B.world(17.6, 0, 2.4)[0] ? 4.6 : 2.2); tx = w[0]; tz = w[2]; [lx, , lz] = T.now === 'two' ? o3 : B.world(23.5, 0, 11); }
    else { const free = a.mode === 'free'; tx = (free ? Math.min(a.x, -1152) : face(m.S + a.off)) - near; tz = o3[2] + (free ? 0.5 : 0.8); if (/edge/.test(T.now)) tz = o3[2] + 2.5; }
    const d = Math.hypot(tx - x, tz - z), v = Math.min(pace * step, d); if (d > 0.05) { x += ((tx - x) / d) * v; z += ((tz - z) / d) * v; }
    P.x = x; P.z = z; P.y = s.world.floor(x, z, P.y + 0.6).y; P.eyeY = P.y + 1.66; P.vx = P.vz = 0;
    // Looks at a place a little ahead of him on the ground, or at him.
    const free = a.mode === 'free' || /edge|steps/.test(T.now), gx = free ? Math.max(lx, -1150.5) + 0.8 : lx, gz = free ? lz - 2.6 : lz; P.yaw = Math.atan2(-(gx - x), -(gz - z)); P.pitch = free ? -Math.atan2(1.6, Math.hypot(gx - x, gz - z)) : 0;
    const want = free && lamp(time, T); if (want !== s.garage.lit) s.garage.lamp(want);
    s.frame(step);
    if (T.now !== last) { last = T.now; log.push([+time.toFixed(1), last, +(m.S + a.off).toFixed(1)]); tell?.(log.at(-1)); }
    if (until(T, time)) return { log, time };
    if (s.quests.has('walk')) return { log, time, done: true };
  }
  return { log, time: most };
}
/** The same with keys: W held down, the view turned to where one wants to go, round trunks and people, E at "Light". */
export function keyed(s, T, { most = 480, tell, step = 1 / 30 } = {}) {
  const P = s.player, I = s.input, log = []; let last = '', was = [P.x, P.z], stuck = 0, aside = 0, way = 1;
  const press = (c, on) => I.set(c, on);
  for (let time = 0; time < most; time += step) {
    const m = T.man, a = T.M.at, o = [0, 0, 0]; a.put(m.S, 0, 0.8, o); let tx = -1155.6, tz = o[2] + 0.4, gx = o[0], gz = o[2];
    const free = a.mode === 'free' || /edge|steps/.test(T.now);
    if (T.now === 'inside' || (a.mode === 'room' && T.M.show)) { const [x, , z] = B.local(P.x, P.y, P.z), X = a.mode === 'room' ? Math.min(15, m.S + a.off - 0.6) : 4; [tx, , tz] = x < 1.6 ? B.world(x < -0.6 ? -0.4 : 2.6, 0, 2.0) : B.world(X, 0, 2.4); if (z > 7 && x < 0) [tx, , tz] = B.world(-1.6, 0, 2.2); }
    else if (T.now === 'two' || T.now === 'row') [tx, , tz] = B.world(19.5, 0, 2.2);
    if (T.now === 'edge') tz = o[2] + 2;
    if (a.mode === 'free') tz = o[2] + 0.5;
    const d = Math.hypot(tx - P.x, tz - P.z), go = d > (a.mode === 'room' ? 0.7 : 1.0); let yaw = Math.atan2(-(tx - P.x), -(tz - P.z));
    // Somebody who does not get on takes a step aside.
    if ((stuck += step) > 0.5) { if (go && Math.hypot(P.x - was[0], P.z - was[1]) < 0.12 && aside <= 0) { aside = 0.7; way = -way; } was = [P.x, P.z]; stuck = 0; }
    if (aside > 0) aside -= step;
    const look = free && T.now !== 'ride' ? Math.atan2(-(Math.max(gx, -1150.5) + 0.8 - P.x), -(gz - 2.6 - P.z)) : yaw; P.yaw = go && !free ? yaw : look; P.pitch = free ? -0.3 : 0;
    const f = [-Math.sin(P.yaw), -Math.cos(P.yaw)], r = [Math.cos(P.yaw), -Math.sin(P.yaw)], dx = (tx - P.x) / (d || 1), dz = (tz - P.z) / (d || 1), F = dx * f[0] + dz * f[1], R = dx * r[0] + dz * r[1];
    press('KeyW', go && F > 0.38); press('KeyS', go && F < -0.38); press('KeyD', (go && R > 0.38 && aside <= 0) || (aside > 0 && way > 0)); press('KeyA', (go && R < -0.38 && aside <= 0) || (aside > 0 && way < 0)); press('ShiftLeft', go && d > 7);
    const light = s.game.prompts.current?.label === 'Light'; press('KeyE', light && Math.floor(time * 4) % 2 === 0);
    s.frame(step);
    if (T.now !== last) { last = T.now; log.push([+time.toFixed(1), last, +(m.S + a.off).toFixed(1), +P.x.toFixed(1), +P.z.toFixed(1)]); tell?.(log.at(-1)); }
    if (s.game.quests.has('walk')) { for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'KeyE']) press(c, false); return { log, time, done: true }; }
  }
  for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'KeyE']) press(c, false);
  return { log, time: most };
}
