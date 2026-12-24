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
  for (const zc of [-3032, -3130, -3190, -3240, -3290]) { await s.put(-1157, zc, 0); for (let z = zc + 32; z > zc - 32; z -= 1) { const S = -z; if (!FRONTS.some(([a, , b]) => S > a + 0.5 && S < b - 0.5)) continue; let hit = 0; const y = s.world.surface(-1156.8, z).y; for (let x = -1156.4; x < -1146; x += 0.04) if (s.world.collision.blocked(x, z, y + 1.68, y + 1.72)) { hit = x; break; } if (!hit) continue; seen++; const d = face(S) - hit; if (d > 0.09) { off++; worst += ` ${S}:${d.toFixed(2)}`; } } }
  t.ok(seen > 180 && off < 3, `the fronts stand where the route has them, ${seen} looked at, ${off} stand out farther${worst}`);
}
{
  await start(); await s.put(-1157, -3003, 0); s.run(1);
  const r = walk(); s.frame();
  t.ok(r.done, `from the sign to the front row in ${r.time.toFixed(0)} s: ${r.log.map((l) => l[1]).join(' ')}`);
  t.ok(U.uWalk.value.x === 2 && U.uWalk.value.w === 0, 'two in every light afterwards, and none is empty');
}
t.done();
