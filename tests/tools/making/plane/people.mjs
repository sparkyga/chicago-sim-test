// Is a course fair? Made-up people fly it with mouse, keys and thumb, new, fair and good.   node tests/tools/making/plane/run.mjs tests/tools/making/plane/people.mjs course [seeds]
import { boot } from '@/tests/sim/boot.mjs';
import { layout } from '@/src/game/race';
import { way } from '@/src/game/race/way';
import { AIR } from '@/src/landmarks/races/air';
import { fly, HANDS, load, Person, SKILLS, snags } from '@/tests/sim/airbot.mjs';
const [id, seeds = '8'] = process.argv.slice(2), c = AIR.find((q) => q.id === id), s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world, L = layout(c), n = L.length;
await load(s, c);
const bad = snags(W, c); console.log(`${c.name}: ${n} gates, ${(way(W, L, c.start, (c.laps ?? 1) > 1).at(-1).s * 1).toFixed(0)} m a lap. In the way: ${bad.length ? bad.filter((_, i) => !(i % Math.ceil(bad.length / 6))).join('; ') : 'nothing'}`);
const path = way(W, L, c.start, (c.laps ?? 1) > 1), all = Array(n).fill(0), notes = {}, where = [], t0 = Date.now(); let runs = 0;
for (const hand of HANDS) for (const skill of SKILLS) {
  const R = []; for (let k = 0; k < +seeds; k++) { const r = fly(W, c, new Person(W, c, path, hand, skill, 17 + k * 7)); runs++; R.push(r); for (const g of r.lost) all[g]++; for (const q of r.notes) { const w = q.match(/ at ([\d.-]+),([\d.-]+),([\d.-]+) /); if (w) where.push(w.slice(1).map(Number)); const e = q.replace(/[\d.]+,[\d.-]+,[\d.-]+ /, '').replace(/ by [\d.]+/, '').replace(/ [\d.-]+\)/, ')'); notes[e] = (notes[e] ?? 0) + 1; } }
  R.sort((a, b) => a.time + a.extra - b.time - b.extra); const T = R.map((r) => r.time + r.extra), q = (f) => T[Math.min(T.length - 1, Math.floor(T.length * f))].toFixed(1), m = (k) => (R.reduce((a, r) => a + r[k], 0) / R.length).toFixed(1);
  console.log(`${hand.padEnd(5)} ${skill.padEnd(4)} best ${q(0)} median ${q(0.5)} worst ${q(0.99)}   missed ${m('misses')} bumps ${m('bumps')}`);
}
console.log(`missed by gate (${runs} runs): ${all.map((a, i) => (a ? `${i + 1}:${a}` : '')).filter(Boolean).join(' ') || 'none'}`);
const spots = {}; for (const h of where) { const k = h.map((q) => Math.round(q / 12) * 12).join(','); spots[k] = (spots[k] ?? 0) + 1; } const top = Object.entries(spots).sort((a, b) => b[1] - a[1]).slice(0, 10); if (top.length) console.log('hit things at (x,y,z): ' + top.map(([k, v]) => `${v}x ${k}`).join('; '));
console.log(Object.entries(notes).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${v}x ${k}`).join('; ')); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s, medals ${c.medals.join(' ')}`);
process.exit(0);
