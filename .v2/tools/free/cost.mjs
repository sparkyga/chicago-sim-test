// What the player's own update costs, in thousandths of a second per frame.
import { boot } from '@/tests/sim/boot.mjs';
import { load, Walker } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P;
const time = (name, x, z, y, yaw, space) => { let n = 0, sum = 0, max = 0; for (let r = 0; r < 12; r++) { w.put(x, y, z); w.keys.clear(); if (space) w.keys.add('Space'); for (let i = 0; i < 90; i++) { P.yaw = yaw; const t = performance.now(); P.update(1 / 60, w.input); const d = performance.now() - t; if (r > 3) { sum += d; n++; max = Math.max(max, d); } } } console.log(name.padEnd(34), (sum / n * 1000).toFixed(0).padStart(6), 'average', (max * 1000).toFixed(0).padStart(7), 'at most'); };
await load(s, -520, -3040, 120); const y = W.surface(-520, -3040).y;
time('walking on a street', -520, -3040, y, 0.4); time('running against houses', -520, -3040, y, 1.6);
await load(s, 1238, -1340, 120); time('swimming in the harbor', 1300, -1340, -1.3, 1.57); time('swimming at a high wall', 1238.5, -1345, -1.3, 1.57); time('with Space held', 1300, -1340, -1.3, 1.57, true);
await load(s, 736.75, -292.25, 100); time('at the wall of a court', 736.75, -292.25, 7.12, 0); time('at the wall of a court, Space', 736.75, -292.25, 7.12, 0, true);
if (s.game.ladders) { let t = performance.now(); for (let i = 0; i < 2000; i++) s.game.ladders.update(736, -292); console.log('ladders per frame'.padEnd(34), ((performance.now() - t) / 2).toFixed(0).padStart(6)); const L = [...s.game.ladders.drawn.values()].flat(); console.log(`${L.length} meshes, ${L.reduce((a, m) => a + m.geometry.index.count / 3, 0)} triangles, ${L.filter((m) => m.visible).length} shown`); }
process.exit(0);
