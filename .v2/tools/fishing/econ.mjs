// What an hour of fishing brings, by way and skill:   node .v2/tools/fishing/go.mjs .v2/tools/fishing/econ.mjs [bobber|lure|ice]
import { at, ICY, mean, visit, WATERS } from '@/tests/sim/anglers.mjs';
import * as K from '@/src/landmarks/fishing/kinds';
for (const way of process.argv.slice(2)) for (const who of ['careless', 'average', 'good']) {
  const r = (way === 'ice' ? ICY : WATERS).flatMap((e, i) => Array.from({ length: 5 }, (_, k) => visit(who, way, at(e), 1200, i * 97 + k * 13 + 5))), h = (f) => mean(r.map(f)) * 3, n = {};
  for (const q of r) for (const c of q.got) if (c.kind) n[c.kind.id] = (n[c.kind.id] ?? 0) + 1;
  console.log(`${way} ${who}: ${h((q) => q.xp).toFixed(0)} XP, ${h((q) => q.bites).toFixed(0)} bites, ${h((q) => q.hooks).toFixed(0)} hooks, ${h((q) => q.got.length).toFixed(0)} landed, ${(h((q) => q.xp) / h((q) => q.got.length)).toFixed(0)} XP each, fights ${(h((q) => q.fight) / 36).toFixed(0)}% of the time | ${Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => `${k} ${v} (${K.kind(k).xp})`).join(', ')}`);
}
