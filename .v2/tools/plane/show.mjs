// Where the show plane goes, how close to the crowd, and which tricks come off: two rounds.   node .v2/tools/plane/run.mjs .v2/tools/plane/show.mjs
import { boot } from '@/tests/sim/boot.mjs';
import { BEACH, SHOW } from '@/src/landmarks/seaplanes/crowd';
const s = await boot({ save: { xp: 0 }, settings: { life: 1 } }), { game } = s; s.conditions.time = new Date('2026-08-15T14:00:00-05:00'); await s.go(2190, 655); s.run(2);
const o = game.stage.scene.children.filter((q) => q.children.length > 10 && Math.hypot(q.position.x - 2275, q.position.z - 540) < 800 && q.position.y > 2)[0]; let near = 1e9, t0 = Date.now();
for (let t = 0; t < 80; t += 1 / 60) { s.frame(); if (!o) break; const x = o.position.x - SHOW.x, z = o.position.z - SHOW.z, d = Math.hypot(o.position.x - BEACH.x, o.position.z - BEACH.z); near = Math.min(near, d); if (Math.round(t * 60) % 60 === 0) console.log(`${t.toFixed(0)} s: along ${(x * SHOW.tx + z * SHOW.tz).toFixed(0)}, out ${(x * SHOW.nx + z * SHOW.nz).toFixed(0)}, up ${o.position.y.toFixed(0)}, ${d.toFixed(0)} m from the crowd, bank ${(o.rotation.x * 57.3).toFixed(0)}, pitch ${(o.rotation.z * 57.3).toFixed(0)}`); }
console.log(o ? `closest ${near.toFixed(0)} m` : 'no plane', `${((Date.now() - t0) / 80 / 60).toFixed(2)} ms a frame`); process.exit(0);
