// The bot on every course, or on the ones named: time, misses, and what people of different skill make of it.   node .v2/tools/race/go.mjs .v2/tools/race/drive.mjs [ids] [--path file.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { boot, dice } from '@/tests/sim/boot.mjs';
import { layout } from '@/src/game/race';
import { Pilot, race } from '@/tests/sim/pilot.mjs';
const lines = JSON.parse(readFileSync(`${process.env.SIM_ROOT}/tests/sim/lines.json`)), a = process.argv.slice(2), f = a.indexOf('--path'), file = f < 0 ? null : a.splice(f, 2)[1], s = await boot({ settings: { life: 0, raceAgainst: 'off' }, save: { xp: 0 } }), R = s.game.races, trail = [];
for (const c of R.list.filter((q) => a.length ? a.includes(q.id) : true)) {
  const log = [], last = {}, r = await race(s, c.id, new Pilot(c, lines[c.id]), { each: (r) => { if (r.next !== last.n) { last.n = r.next; log.push(`${r.next}@${r.t.toFixed(0)}/${Math.hypot(r.v.vx, r.v.vz).toFixed(0)}`); } trail.push([r.v.x, r.v.z]); last.r = r; }, most: 400 });
  console.log(`${c.id}: ${r ? `${r.time} s, ${r.misses} missed` : `STUCK at gate ${last.r?.next} near ${last.r?.v.x.toFixed(0)},${last.r?.v.z.toFixed(0)} t ${last.r?.t.toFixed(0)}`}  ${log.join(' ')}`);
  if (R.on) { const x = R.on; x.stop(); } s.garage.forget();
}
if (file) { writeFileSync(file, JSON.stringify(trail)); writeFileSync(file.replace('.json', '.gates'), JSON.stringify(layout(R.find(a[0])).map((l) => [l.x + l.rx * l.a, l.z + l.rz * l.a, l.x + l.rx * l.b, l.z + l.rz * l.b, l.mark]))); } process.exit(0);
