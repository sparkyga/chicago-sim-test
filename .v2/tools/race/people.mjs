// Three kinds of people on a course, a few runs each: what the medals should ask for.   go.mjs people.mjs id [runs]
import { readFileSync } from 'node:fs';
import { boot, dice } from '@/tests/sim/boot.mjs';
import { PEOPLE, Pilot, plain, race } from '@/tests/sim/pilot.mjs';
const [id, runs = 3] = process.argv.slice(2), lines = JSON.parse(readFileSync(`${process.env.SIM_ROOT}/tests/sim/lines.json`)), s = await boot({ settings: { life: 0, raceAgainst: 'off' } }), c = s.game.races.find(id), out = [];
const best = await race(s, id, new Pilot(c, lines[id]), { most: 420 });
for (const [k, h] of Object.entries(PEOPLE)) { const t = []; for (let i = 0; i < runs; i++) { const l = k === 'good' ? { ...lines[id], at: lines[id].at.map((a, j) => (a + plain(c).at[j]) / 2) } : plain(c), r = await race(s, id, new Pilot(c, l, h, dice(i * 31 + k.length)), { most: 420 }); t.push(r ? r : null); } out.push(`${k} ${t.map((r) => (r ? `${r.time.toFixed(0)}${r.misses ? `(${r.misses})` : ''} ${(r.time / best.time).toFixed(2)}` : 'lost')).join(', ')}`); }
console.log(`${id}: bot ${best?.time} | ${out.join(' | ')}`); process.exit(0);
