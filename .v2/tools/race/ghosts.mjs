// Drives courses with the bot in the real game and writes the runs down: the fast ghosts that ship with the game. Merges into the file.
//   node .v2/tools/race/go.mjs .v2/tools/race/ghosts.mjs [ids]      then look at the printed times against the medals in water.ts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { Pilot, race } from '@/tests/sim/pilot.mjs';
const root = process.env.SIM_ROOT, file = `${process.env.INTO ?? `${root}/src/landmarks/races`}/ghosts.json`, lines = JSON.parse(readFileSync(`${root}/tests/sim/lines.json`)), ids = process.argv.slice(2), s = await boot({ settings: { life: 0, raceAgainst: 'off' }, save: { xp: 0 } }), R = s.game.races, out = existsSync(file) ? JSON.parse(readFileSync(file)) : {};
R.locked = () => null;
for (const c of R.list.filter((q) => (ids.length ? ids.includes(q.id) : !!lines[q.id]))) {
  const r = await race(s, c.id, new Pilot(c, lines[c.id]), { most: 420 });
  if (!r || r.misses) { console.log(`${c.id}: ${r ? `${r.misses} missed` : 'did not finish'}, not written`); if (R.on) R.on.stop(); s.garage.forget(); continue; }
  const { at, ...run } = R.shelf.get(c.id); out[c.id] = run;
  console.log(`${c.id.padEnd(14)} ${r.time.toFixed(2)} s, ${(run.d.length / 1024).toFixed(1)} KB, medals ${c.medals.join(' ')}`);
  R.on.stop(); s.garage.forget();
}
writeFileSync(file, `{\n${Object.keys(out).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n')}\n}\n`); process.exit(0);
