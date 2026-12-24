// Looks for the fastest line of a bot round an air course: across each gate, height, how far it looks ahead and when it eases off.
//   node tests/tools/making/plane/run.mjs tests/tools/making/plane/bot.mjs course [seconds] [save]       `save` writes the line to tests/sim/airplans.json. It goes on from the line that is there.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { boot, dice } from '@/tests/sim/boot.mjs';
import { layout } from '@/src/game/race';
import { through } from '@/src/game/race/way';
import { AIR } from '@/src/landmarks/races/air';
import { Bot, fly, load, plan } from '@/tests/sim/airbot.mjs';
const [id, secs = '35', save] = process.argv.slice(2), c = AIR.find((q) => q.id === id), s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world, L = layout(c), F = `${process.env.SIM_ROOT}/tests/sim/airplans.json`;
await load(s, c);
const had = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8'))[id] : null, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const base = L.map((l) => ({ o: l.mark === 'left' ? -0.6 : l.mark === 'right' ? 0.6 : 0, y: through(W, l)[1] - W.surface(l.x, l.z).y, look: 1, gas: 0.6 })), low = (l) => Math.max(1.6, l.lo + 1.5), high = (l) => l.hi - 4;
const run = (p) => fly(W, c, new Bot(W, c, p)), cost = (q) => q.time + q.misses * 6 + q.bumps * 1.5 + q.tight * 2 + q.close * 3;
let best = base, r = run(base); const first = r;
if (had && had.length === L.length && had[0].length === 4) { const p = plan(had), q = run(p); if (cost(q) < cost(r)) { best = p; r = q; } }
const t0 = Date.now(), rnd = dice(Number(process.argv[5] ?? 5)); let n = 0;
for (; Date.now() - t0 < Number(secs) * 1000; n++) {
  const big = Math.max(0.12, 1 - (Date.now() - t0) / (Number(secs) * 900)), i = Math.floor(rnd() * L.length), q = best.map((e) => ({ ...e }));
  for (const k of rnd() < 0.3 ? [i, (i + 1) % L.length] : [i]) { const l = L[k], e = q[k]; e.o = clamp(e.o + (rnd() - 0.5) * 1.6 * big, -1, 1); if (rnd() < 0.5) e.look = clamp(e.look + (rnd() - 0.5) * 1.2 * big, 0.35, 2.2); if (rnd() < 0.25) e.gas = clamp(e.gas + (rnd() - 0.5) * 1.6 * big, 0.1, 3); if (rnd() < 0.5) e.y = clamp(e.y + (rnd() - 0.5) * 18 * big, low(l), high(l)); }
  const e = run(q); if (cost(e) < cost(r)) { best = q; r = e; }
}
const out = best.map((e) => [+e.o.toFixed(3), +e.y.toFixed(1), +e.look.toFixed(2), +e.gas.toFixed(2)]), final = run(plan(out));
console.log(`${id}: first ${first.time.toFixed(2)}, after ${n} tries ${r.time.toFixed(2)} (rounded ${final.time.toFixed(2)}), missed ${final.misses}, bumps ${final.bumps}, tight ${final.tight} (${final.air.toFixed(1)} m) ${final.notes.slice(0, 4).join('; ')}`);
if (save) { if (final.misses || final.tight || final.bumps) console.log('  NOT stored: not a clean run'); else { const all = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8')) : {}; all[id] = out; writeFileSync(F, `{\n${Object.entries(all).map(([k, v]) => `  "${k}": ${JSON.stringify(v)}`).join(',\n')}\n}\n`); } }
process.exit(0);
