// Three kinds of people on a course, several runs each: what the medals should ask for.   go.mjs people.mjs id [runs]
import { readFileSync } from 'node:fs';
import { boot, dice } from '@/tests/sim/boot.mjs';
import { PEOPLE, Pilot, plain, race } from '@/tests/sim/pilot.mjs';
const [id, runs = 5] = process.argv.slice(2), lines = JSON.parse(readFileSync(`${process.env.SIM_ROOT}/tests/sim/lines.json`)), s = await boot({ settings: { life: 0, raceAgainst: 'off' } }), R = s.game.races, c = R.find(id), out = [], own = plain(c);
if (c.after) R.medal = ((f) => (q, t) => (q === c.after && t === undefined ? 3 : f(q, t)))(R.medal.bind(R)); // open it
const best = await race(s, id, new Pilot(c, lines[id]), { most: 420 }), median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const [k, h] of Object.entries(PEOPLE)) {
  const t = [];
  for (let i = 0; i < runs; i++) { const l = k === 'good' ? { ...lines[id], at: lines[id].at.map((a, j) => (a + own.at[j]) / 2) } : k === 'careful' ? { ...own, at: own.at.map((a) => a * 1.5) } : own; t.push(await race(s, id, new Pilot(c, l, h, dice(i * 31 + k.length)), { most: 700 })); }
  const ok = t.filter(Boolean).map((r) => r.time);
  out.push(`${k}: ${ok.length < runs ? `${runs - ok.length} LOST, ` : ''}${ok.length ? `${Math.min(...ok).toFixed(1)} ${median(ok).toFixed(1)} ${Math.max(...ok).toFixed(1)} (x${(median(ok) / best.time).toFixed(2)}), misses ${t.filter(Boolean).map((r) => r.misses).join('')}` : ''}`);
}
console.log(`${id}: bot ${best?.time.toFixed(2)}${best?.misses ? ` (${best.misses} missed)` : ''} | ${out.join(' | ')}`); process.exit(0);
