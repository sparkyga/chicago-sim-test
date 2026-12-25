// Walk: beside the man from the lamp from Addison Street to the front row of the Music Box, at every speed and with every bad habit, and what is left of it afterwards.
import { boot, suite } from './boot.mjs';
import { U } from '../../src/render/materials';
import { FRONTS, face } from '../../src/landmarks/walk/route';
import { tales } from '../../src/landmarks/walk';
import { follow } from './walkbot.mjs';

const t = suite('walk'), s = await boot({ radius: 200, time: '2026-06-21T22:40:00-05:00' }), { game: g, player: P } = s, T = tales[0], n = s.store.data.counts;
const TALK = process.env.WALK_TALK;
const start = async (stage = 0) => { g.garage.lamp(false); delete s.store.data.quests.walk; for (const k of Object.keys(n)) if (/walk/.test(k)) delete n[k]; if (stage) n['walk:at'] = stage; await s.put(-1150, -2850, 0); s.run(0.3); };
const us = { player: P, garage: g.garage, world: s.world, quests: g.quests, frame: (dt) => s.frame(dt) }, walk = (o = {}) => follow(us, T, { tell: TALK ? (l) => console.log(...l) : undefined, ...o });

{ // The table of fronts against what is solid.
  let off = 0, seen = 0, worst = '';
  for (const zc of [-3032, -3130, -3190, -3240, -3290]) { await s.put(-1157, zc, 0); for (let z = zc + 32; z > zc - 32; z -= 1) { const S = -z; if (!FRONTS.some(([a, , b]) => S > a + 0.5 && S < b - 0.5)) continue; let hit = 0; const y = s.world.surface(-1156.8, z).y; for (let x = -1156.4; x < -1146; x += 0.04) if (s.world.surface(x, z).cls !== 1 /* parked cars stand as high as a sign hangs, but in the roadway */ && s.world.collision.blocked(x, z, y + 1.68, y + 1.72)) { hit = x; break; } if (!hit) continue; seen++; const d = face(S) - hit; if (d > 0.09) { off++; worst += ` ${S}:${d.toFixed(2)}`; } } }
  t.ok(seen > 180 && off < 3, `the fronts stand where the route has them, ${seen} looked at, ${off} stand out farther${worst}`);
}
{
  await start(); await s.put(-1157, -3003, 0); s.run(1);
  const r = walk(); s.frame();
  t.ok(r.done, `from the sign to the front row in ${r.time.toFixed(0)} s: ${r.log.map((l) => l[1]).join(' ')}`);
  t.ok(U.uWalk.value.x === 2 && U.uWalk.value.w === 0, 'two in every light afterwards, and none is empty');
}
const DAY = new Date('2026-06-21T13:00:00-05:00'), NIGHT = new Date('2026-06-21T22:40:00-05:00'), OPEN = () => T.on && T.M.show;
const begin = { 0: [-1157, -3003], 2: [-1156, -3100], 3: [-1157, -3146], 4: [-1158.5, -3218], 5: [-1158.5, -3280] };
const from = async (stage) => { await start(stage); await s.put(...begin[stage], 0); s.run(1); };
{ // The four at the curb, before and after.
  const four = () => g.locals.list.filter((l) => /walk-/.test(l.id)); await s.put(-1153, -3015, 0); s.run(20); const z0 = four()[0].z; let gone = 0; s.run(110, () => { gone = Math.min(gone, four()[0].z); });
  t.ok(z0 < -3015 || gone < -3015, `back at Addison Street the light says walk, and they cross (${gone.toFixed(0)})`);
  await s.put(-1153, -3110, 0); s.run(3); await s.put(-1153, -3003, 0); s.run(2); t.ok(n['walk:four'] === 1 && !four()[0].when(), 'and are not there another time');
}
{ // How fast somebody walks changes nothing but the time.
  const T0 = {}; for (const pace of [1.35, 5]) { await from(0); const r = walk({ pace, most: 600 }); T0[pace] = r.done ? r.time : 0; }
  t.ok(T0[1.35] > 200 && T0[5] > 180, `a stroller gets there in ${T0[1.35]?.toFixed(0)} s, a runner in ${T0[5]?.toFixed(0)} s`);
}
{ // By day nothing of it costs anything, and the corner gives the hint.
  await start(); s.conditions.time = DAY; await s.put(-1155, -3003, 0); s.run(7); t.ok(!T.on && !T.M.flat.root.visible && n['hint:walk'] === 1 && U.uWalk.value.w > 20, `by day he is not to be seen, the lamp is empty, and the journal has its hint (${T.on}, ${T.M.flat.root.visible}, ${n['hint:walk']}, ${U.uWalk.value.w})`);
  const t0 = performance.now(); for (let i = 0; i < 6000; i++) T.frame(1 / 60); const day = (performance.now() - t0) / 6; s.conditions.time = NIGHT; s.run(2); const t1 = performance.now(); for (let i = 0; i < 6000; i++) T.frame(1 / 60); const night = (performance.now() - t1) / 6;
  t.ok(day < 60 && night < 160, `${day.toFixed(0)} microseconds a frame by day, ${night.toFixed(0)} with him about`);
}
t.done();
