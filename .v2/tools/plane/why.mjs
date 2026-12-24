// Where does the time go? Average speed, way flown, load and height by hand and skill.   node .v2/tools/plane/run.mjs .v2/tools/plane/why.mjs course
import { boot } from '@/tests/sim/boot.mjs';
import { layout } from '@/src/game/race';
import { way } from '@/src/game/race/trail';
import { AIR } from '@/src/landmarks/races/air';
import { fly, HANDS, load, Person } from '@/tests/sim/airbot.mjs';
const c = AIR.find((q) => q.id === (process.argv[2] ?? 'pylons')), s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world, L = layout(c), path = way(W, L, c.start, (c.laps ?? 1) > 1); await load(s, c);
for (const skill of ['fair', 'good']) for (const hand of HANDS) {
  let n = 0, v = 0, d = 0, was = null, turn = 0, turn2 = 0, climb2 = 0, y = 0, tail = 0; const r = fly(W, c, new Person(W, c, path, hand, skill, 17), (p, t) => { if (p.grounded) return; const f = p.flight; n++; v += f.v; y += f.over; turn += Math.abs(f.turn); turn2 += (f.v * f.turn / 58) ** 2; climb2 += (f.v * f.climb / 58) ** 2; if (was) d += Math.hypot(p.x - was[0], p.y - was[1], p.z - was[2]); was = [p.x, p.y, p.z]; tail += f.over < 6 ? 1 : 0; });
  console.log(`${skill} ${hand.padEnd(5)} ${r.time.toFixed(1)} s: ${(v / n).toFixed(1)} m/s over ${d.toFixed(0)} m, height ${(y / n).toFixed(1)}, turning costs ${(8.5 * turn2 / n).toFixed(2)} and climbing ${(8.5 * climb2 / n).toFixed(2)} m/s²`);
}
process.exit(0);
