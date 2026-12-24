// Flies the air courses without drawing, looks for a fast line, and prints times for medals.
//   node .v2/tools/plane/run.mjs .v2/tools/plane/bot.mjs course [tries] [seconds] [save]    `save` writes the line to tests/sim/airplans.json
import { boot, dice } from '@/tests/sim/boot.mjs';
import { layout, crossing } from '@/src/game/race';
import { AIR } from '@/src/landmarks/races/air';
import { Vehicle, byId } from '@/src/game/vehicles';
import { fly } from '@/tests/sim/airbot.mjs';
const [id, tries = '150', secs = '45', save] = process.argv.slice(2), c = AIR.find((q) => q.id === id), rnd = dice(5);
const s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world, L = layout(c);
// Load the ground along the whole course first.
W.radius = 1e4; const near = (x, z) => W.isReady(x, z, 260); { const R = 300; W.radius = R; const keep = W.detach.bind(W); W.detach = () => {}; const pts = [[c.start.x, c.start.z], ...L.map((l) => [l.x, l.z])]; const all = []; pts.forEach((p, i) => { const q = pts[i + 1] ?? p, n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 150) || 1; for (let k = 0; k < n; k++) all.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); }); for (const p of all) await s.put(p[0], p[1]); }
const start = { x: c.start.x, z: c.start.z };
{ const v = new Vehicle(byId('plane'), W); if (v.fits(c.start.x, c.start.z, c.start.yaw) === null) console.log('START DOES NOT FIT'); for (const l of L) { const q = W.surface(l.x, l.z); if (l.mark === 'pylons') for (const k of [l.a, l.b]) { const e = W.surface(l.x + l.rx * k, l.z + l.rz * k); if (!e.water) console.log(`pylon of gate ${l.i} on land`); } } }
const run = (p, o = {}) => fly(W, c, p, o), base = L.map((l) => ({ o: 0, y: Math.min(l.hi - 4, Math.max(l.lo + 3, l.lo > 20 ? (l.lo + l.hi) / 2 : l.mark === 'ring' ? (l.lo + l.hi) / 2 : 5)), cut: 0 }));
let best = base, r = run(best); console.log('first', r.time.toFixed(2), 'missed', r.misses, r.notes.join('; '));
const cost = (q) => q.time + q.misses * 6 + q.bumps * 2;
const t0 = Date.now(); let n = 0;
for (; n < Number(tries) && Date.now() - t0 < secs * 1000; n++) {
  const big = 1 - n / Number(tries), i = Math.floor(rnd() * L.length), q = best.map((e) => ({ ...e })), l = L[i];
  q[i].o = Math.max(-0.8, Math.min(0.8, q[i].o + (rnd() - 0.5) * (0.3 + big))); q[i].cut = Math.max(0, Math.min(45, q[i].cut + (rnd() - 0.5) * 40 * (0.3 + big))); if (rnd() < 0.4) q[i].y = Math.max(l.lo + 2, Math.min(l.hi - 4, q[i].y + (rnd() - 0.5) * 16));
  const e = run(q); if (cost(e) < cost(r)) { best = q; r = e; }
}
console.log(`best after ${n}: ${r.time.toFixed(2)} missed ${r.misses} bumps ${r.bumps}, splits ${r.splits.map((q) => q.toFixed(1)).join(' ')}`);
console.log(JSON.stringify(best.map((e) => [+e.o.toFixed(2), +e.y.toFixed(1), Math.round(e.cut)])));
if (save) { const { readFileSync, writeFileSync, existsSync } = await import('node:fs'), F = `${process.env.SIM_ROOT}/tests/sim/airplans.json`, all = existsSync(F) ? JSON.parse(readFileSync(F, 'utf8')) : {}; all[id] = best.map((e) => [+e.o.toFixed(2), +e.y.toFixed(1), Math.round(e.cut)]); writeFileSync(F, `{\n${Object.entries(all).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`); }
// People: they aim late and not quite right, and hold less speed.
for (const [name, o] of [['practised', { late: 0.12, off: 0.05, gas: 'full' }], ['fair', { late: 0.22, off: 0.09, gas: 'full' }], ['beginner', { late: 0.35, off: 0.15, gas: 'cruise' }]]) { const a = []; for (let k = 0; k < 12; k++) { const e = run(base, { ...o, seed: k + 1 }); a.push(e); } a.sort((x, y) => x.time + x.extra - y.time - y.extra); const m = a[6]; console.log(`${name}: median ${(m.time + m.extra).toFixed(1)}, best ${(a[0].time + a[0].extra).toFixed(1)}, worst ${(a[11].time + a[11].extra).toFixed(1)}, missed ${(a.reduce((q, e) => q + e.misses, 0) / 12).toFixed(1)}, bumps ${(a.reduce((q, e) => q + e.bumps, 0) / 12).toFixed(1)}`); }
process.exit(0);
