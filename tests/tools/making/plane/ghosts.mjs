// Lets the bot fly every air course in the game itself and keeps the runs as the fast ghosts that come with it.
//   node tests/tools/making/plane/run.mjs tests/tools/making/plane/ghosts.mjs          writes src/landmarks/races/airghosts.json
import { writeFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { AIR } from '@/src/landmarks/races/air';
import { race } from '@/tests/sim/airbot.mjs';
import PLANS from '@/tests/sim/airplans.json';
const s = await boot({ radius: 320, settings: { life: 0 } }), out = {};
for (const c of AIR) { if (!PLANS[c.id]) { console.log('no plan for', c.id); continue; } const r = await race(s, c, PLANS[c.id]); console.log(c.id, r?.time, 'missed', r?.misses, 'medals', c.medals.join(' ')); if (r && !r.misses) { const { at, ...run } = s.game.races.shelf.get(c.id); out[c.id] = run; if (r.medal < 4) console.log('  NOT the top medal'); } s.game.races.leave(); await s.go(1729, -611); }
writeFileSync(`${process.env.SIM_ROOT}/src/landmarks/races/airghosts.json`, JSON.stringify(out)); console.log(Object.keys(out).length, 'runs,', JSON.stringify(out).length, 'bytes');
process.exit(0);
