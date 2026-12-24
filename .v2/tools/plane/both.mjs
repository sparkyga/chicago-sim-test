// The same bot on the bench and in the real race, side by side: do they fly the same way?   node .v2/tools/plane/run.mjs .v2/tools/plane/both.mjs course [seconds]
import { boot } from '@/tests/sim/boot.mjs';
import { AIR } from '@/src/landmarks/races/air';
import { Bot, fly, load, plan } from '@/tests/sim/airbot.mjs';
import PLANS from '@/tests/sim/airplans.json';
const c = AIR.find((q) => q.id === process.argv[2]), sec = Number(process.argv[3] ?? 12), s = await boot({ radius: 320, settings: { life: 0 } }), R = s.game.races, A = [], B = [], row = (v, n) => [v.x, v.y, v.z, v.flight.v, n];
await load(s, c); fly(s.world, c, new Bot(s.world, c, plan(PLANS[c.id])), (v, t, n) => A.push(row(v, n)));
const bot = new Bot(s.world, c, plan(PLANS[c.id])); await s.go(c.at.x, c.at.z); R.begin(c.id, false); for (let i = 0; i < 4000 && !R.on; i++) { s.frame(); await new Promise((r) => setImmediate(r)); }
const r = R.on; while (r.state !== 'over' && B.length < sec * 60) { const go = r.state === 'run'; if (go) r.v.auto = bot.drive(r.v, r.next, 1 / 60); s.frame(); while (!s.world.isReady(r.v.x, r.v.z, 200)) { s.world.update(r.v.x, r.v.z); await new Promise((q) => setImmediate(q)); } if (go) B.push(row(r.v, r.next)); }
for (let i = 0; i < Math.min(A.length, B.length); i += 30) console.log(`${(i / 60).toFixed(1)}  ${A[i].map((q) => q.toFixed(1)).join(' ')}   |   ${B[i].map((q) => q.toFixed(1)).join(' ')}`);
process.exit(0);
