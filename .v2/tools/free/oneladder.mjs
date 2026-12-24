// A ladder of the list, climbed the way the suite does it, step by step.   oneladder.mjs x,z ...
import { boot } from '@/tests/sim/boot.mjs';
import { load, Walker } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 350, settings: { life: 0 } }), { game, world: W } = s, C = W.collision, w = new Walker(s), P = w.P;
for (const e of process.argv.slice(2)) {
  const [x, z] = e.split(',').map(Number); await load(s, x, z, 90); s.run(1); const all = game.ladders.around(x, z), l = all.find((q) => Math.hypot(q.x - x, q.z - z) < 0.4), c = [...game.ladders.courts.values()].flat().find((q) => Math.hypot(q.x - x, q.z - z) < 0.4); console.log('==', e, l ? 'stands' : 'is left out', JSON.stringify(l ?? c)); const L = l ?? c; if (!L) continue;
  const fx = -Math.sin(L.yaw), fz = -Math.cos(L.yaw), foot = W.floor(L.x - fx * 0.5, L.z - fz * 0.5, L.y0 + 1); console.log('foot', foot.kind, foot.y.toFixed(2), 'top', W.floor(L.x + fx * 0.5, L.z + fz * 0.5, 1e4).y.toFixed(2), 'near', C.near(L.x, L.z, 0.6, []).map((p) => `${p.style}[${p.z0.toFixed(1)}..${p.z1.toFixed(1)}]`).join(' '), 'posts', C.columns(L.x, L.z, 0.8).map((p) => `${p.y0.toFixed(1)}..${p.y1.toFixed(1)} ${p.soft}`).join());
  w.put(L.x - fx * 0.5, foot.y, L.z - fz * 0.5); w.slow = 0; const o = []; let last = ''; for (let t = 0; t < 16; t += 1 / 30) { w.step(L.yaw, true); const k = P.climb ? (P.climb.ladder ? 'ladder' : P.climb.kind) : P.swimming ? 'swims' : P.grounded ? 'stands' : 'air'; if (k !== last || Math.round(t * 30) % 60 === 0) o.push(`${t.toFixed(1)} ${k} ${P.x.toFixed(1)},${P.y.toFixed(1)},${P.z.toFixed(1)}`); last = k; } console.log(o.slice(0, 22).join(' | '));
}
process.exit(0);
