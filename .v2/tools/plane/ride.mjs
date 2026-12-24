// The bot in a real race, with what happens on the way.   node .v2/tools/plane/run.mjs .v2/tools/plane/ride.mjs course
import { boot } from '@/tests/sim/boot.mjs';
import { AIR } from '@/src/landmarks/races/air';
import { Bot, plan } from '@/tests/sim/airbot.mjs';
import PLANS from '@/tests/sim/airplans.json';
const c = AIR.find((q) => q.id === process.argv[2]), s = await boot({ radius: 320, settings: { life: 0 } }), R = s.game.races, bot = new Bot(s.world, c, plan(PLANS[c.id]));
await s.go(c.at.x, c.at.z); R.begin(c.id, false); for (let i = 0; i < 4000 && !R.on; i++) { s.frame(); await new Promise((r) => setImmediate(r)); }
const r = R.on; let last = -1, t = 0, v0 = 0; s.garage.pilot.onNews.push((n, v) => console.log(`   ${n.what} ${n.n.toFixed(2)} at ${v.x.toFixed(0)},${v.y.toFixed(1)},${v.z.toFixed(0)}`));
for (; r && t < 120 && r.state !== 'over'; t += 1 / 60) { if (r.state === 'run') r.v.auto = bot.drive(r.v, r.next, 1 / 60); s.frame(); while (!s.world.isReady(r.v.x, r.v.z, 200)) { s.world.update(r.v.x, r.v.z); await new Promise((q) => setImmediate(q)); } if (R.on !== r) { console.log('race ended', s.said.slice(-3)); break; } const v = r.v.flight.v; if (r.state === 'run' && v < v0 * 0.9) console.log(`   lost speed ${v0.toFixed(0)} to ${v.toFixed(0)} at ${r.v.x.toFixed(0)},${r.v.y.toFixed(1)},${r.v.z.toFixed(0)}`); v0 = v; if (r.next !== last) { last = r.next; console.log(`${r.time.toFixed(2)} gate ${r.next} v ${v.toFixed(1)} missed ${r.misses} at ${r.v.x.toFixed(0)},${r.v.y.toFixed(1)},${r.v.z.toFixed(0)}`); } }
console.log(r?.state, r?.result?.time, s.said.slice(-4)); process.exit(0);
