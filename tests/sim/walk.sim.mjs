// Walk: beside the man from the lamp from Addison Street to the front row of the Music Box, at every speed and with every bad habit, and what is left of it afterwards.
import { boot, suite } from './boot.mjs';
import { U } from '../../src/render/materials';
import { builder } from '../../src/landmarks/musicbox/plan';
import { AT, FRONTS, face } from '../../src/landmarks/walk/route';
import { tales } from '../../src/landmarks/walk';

const t = suite('walk'), s = await boot({ radius: 200, time: '2026-06-21T22:40:00-05:00' }), { game: g, player: P } = s, T = tales[0], B = builder(), n = s.store.data.counts;
const TALK = process.env.WALK_TALK;
const start = async (stage = 0) => { g.garage.lamp(false); delete s.store.data.quests.walk; for (const k of Object.keys(n)) if (/walk/.test(k)) delete n[k]; if (stage) n['walk:at'] = stage; await s.put(-1150, -2850, 0); s.run(0.3); };
/** Somebody who walks beside him: `pace` metres a second, `lamp` what the flashlight does. Goes straight, as on rails, because walls and trees are the business of other suites. */
function follow(o = {}) {
  const { pace = 2.2, most = 420, lamp = () => true, until = () => false, away = 0 } = o, log = []; let last = '', x = P.x, z = P.z;
  for (let time = 0; time < most; time += 1 / 30) {
    const m = T.man, a = T.M.at, o3 = [0, 0, 0]; a.put(m.S, 0, 0.8, o3);
    let tx, tz;
    if (T.now === 'inside' || a.mode === 'room' && T.M.show) { const lx = a.mode === 'room' ? m.S + a.off - 0.6 : 2.5, w = B.world(Math.min(15.4, Math.max(2.5, lx)), 0, 2.4); tx = w[0]; tz = w[2]; } else if (T.now === 'row' || T.now === 'two') { const w = B.world(19.5, 0, 3); tx = w[0]; tz = w[2]; }
    else { const free = a.mode === 'free'; tx = (free ? Math.min(a.x, -1152) : face(m.S + a.off)) - 3.6; tz = o3[2] + (free ? 1 : 0.8) ; if (/edge/.test(T.now)) tz = o3[2] + 2.5; if (free && T.now !== 'ride') tz = Math.min(z, o3[2] + 0.5); }
    const d = Math.hypot(tx - x, tz - z), v = Math.min(pace / 30, d); if (d > 0.05) { x += ((tx - x) / d) * v; z += ((tz - z) / d) * v; }
    P.x = x; P.z = z; P.y = s.world.floor(x, z, P.y + 0.6).y; P.eyeY = P.y + 1.66; P.vx = P.vz = 0;
    // Looks at a place a little ahead of him on the ground, or at him.
    const free = a.mode === 'free' || /edge|steps/.test(T.now), gx = free ? Math.max(o3[0], -1150.5) + 0.8 : o3[0], gz = free ? o3[2] - 2.6 : o3[2]; P.yaw = Math.atan2(-(gx - x), -(gz - z)); P.pitch = free ? -Math.atan2(1.6, Math.hypot(gx - x, gz - z)) : 0;
    const want = free && lamp(time, T); if (want !== g.garage.lit) g.garage.lamp(want);
    s.frame(1 / 30);
    if (T.now !== last) { last = T.now; log.push([+time.toFixed(1), last, +(m.S + a.off).toFixed(1)]); if (TALK) console.log(...log.at(-1)); }
    if (until(T, time)) return { log, time };
    if (g.quests.has('walk')) return { log, time, done: true };
  }
  return { log, time: most };
}

{ // The table of fronts against what is solid.
  let off = 0, seen = 0, worst = '';
  for (const zc of [-3032, -3130, -3190, -3240, -3290]) { await s.put(-1157, zc, 0); for (let z = zc + 32; z > zc - 32; z -= 1) { const S = -z; if (!FRONTS.some(([a, , b]) => S > a + 0.5 && S < b - 0.5)) continue; let hit = 0; const y = s.world.surface(-1156.8, z).y; for (let x = -1156.4; x < -1146; x += 0.04) if (s.world.collision.blocked(x, z, y + 1.68, y + 1.72)) { hit = x; break; } if (!hit) continue; seen++; const d = face(S) - hit; if (d > 0.09) { off++; worst += ` ${S}:${d.toFixed(2)}`; } } }
  t.ok(seen > 180 && off < 3, `the fronts stand where the route has them, ${seen} looked at, ${off} stand out farther${worst}`);
}
{
  await start(); await s.put(-1157, -3003, 0); s.run(1);
  const r = follow();
  t.ok(r.done, `from the sign to the front row in ${r.time.toFixed(0)} s: ${r.log.map((l) => l[1]).join(' ')}`);
  t.ok(U.uWalk.value.x === 2 && U.uWalk.value.w === 0, 'two in every light afterwards, and none is empty');
}
t.done?.();
