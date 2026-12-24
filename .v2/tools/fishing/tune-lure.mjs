// Tries settings of the lure:   node .v2/tools/fishing/go.mjs .v2/tools/fishing/tune-lure.mjs share rare shy chased mild [more sets of five]
import { at, mean, visit, WATERS } from '@/tests/sim/anglers.mjs';
import { LURE } from '@/src/landmarks/fishing/lure';
import { T_ } from '@/src/landmarks/fishing/angler';
const a = process.argv.slice(2).map(Number);
for (let i = 0; i + 4 < a.length; i += 5) {
  const [share, rare, shy, chased, mild] = a.slice(i, i + 5), out = [];
  Object.assign(LURE, { share, rare, shy, mild }); T_.chased = chased;
  out.push(`share ${share} rare ${rare} shy ${shy} chased ${chased} mild ${mild}`);
  for (const who of ['careless', 'average', 'good']) {
    const by = WATERS.map((e, i) => { const r = Array.from({ length: 5 }, (_, k) => visit(who, 'lure', at(e), 1200, i * 97 + k * 13 + 5)), h = (f) => mean(r.map(f)) * 3; return { xp: h((q) => q.xp), hooks: h((q) => q.hooks), got: h((q) => q.got.length), last: h((q) => q.last), fol: h((q) => q.follows) }; }), all = (k) => mean(by.map((b) => b[k]));
    out.push(`   ${who.padEnd(8)} ${all('xp').toFixed(0).padStart(5)} XP an hour (${by.map((b) => b.xp.toFixed(0)).join(' ')}), hooked ${all('hooks').toFixed(0)}, landed ${all('got').toFixed(0)}, at the feet ${all('last').toFixed(1)}, a follower every ${(3600 / all('fol')).toFixed(0)} s (winter lake ${(3600 / by[0].fol).toFixed(0)})`);
  }
  console.log(out.join('\n'));
}
