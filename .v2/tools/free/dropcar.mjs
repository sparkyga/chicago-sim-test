// Vehicles that come down on the gap between two houses: do they stay on top, and if not, can they be left and driven away?   dropcar.mjs [blocks] [seed] [ids]
import { boot } from '@/tests/sim/boot.mjs';
import { load } from '@/tests/sim/ways.mjs';
import { budge } from '@/tests/sim/drivers.mjs';
import { VEHICLES } from '@/src/game/vehicles';
const [N = 10, seed = 1, only = 'bike+scooter+moped+goat+cab+hotdog+hover'] = process.argv.slice(2), ids = only.split('+'); let q = Number(seed) * 7919 + 1; const rnd = () => ((q = (q * 48271) % 2147483647) / 2147483647);
const s = await boot({ radius: 250, settings: { life: 0 }, save: { xp: 1e6, door: true } }), { world: W, garage: G, player: P, game } = s, C = W.collision, sum = {}, bad = [];
for (let b = 0; b < Number(N); b++) {
  let bx, bz; do { bx = -3100 + rnd() * 6200; bz = -3800 + rnd() * 6000; } while (!W.inPlay(bx, bz)); await load(s, bx, bz, 90); game.settled = true; let k = 0;
  for (let i = 0; i < 5000 && k < ids.length; i++) {
    const id = ids[k], r = VEHICLES.find((d) => d.id === id).r, x = bx + (rnd() - 0.5) * 130, z = bz + (rnd() - 0.5) * 130, f = W.floor(x, z, 90); if (f.kind !== 'ground' || W.surface(x, z).water || C.blocked(x, z, f.y + 0.3, f.y + 1.5) || !C.narrow(x, z, f.y + 0.3, f.y + 2, r, 0.25)) continue;
    const tops = C.tops(x, z, r, f.y + 2.6, 90); if (tops.length < 2) continue; const top = Math.min(...tops); if (C.narrow(x, z, top + 0.6, top + 2.6, r, 0.25)) continue; if (rnd() < 0.5 && k < 3) { k++; continue; } k++; sum[id] ??= { n: 0, on: 0, down: 0 }; sum[id].n++;
    G.forget(); game.arrive(x, z, rnd() * 6.28); P.y = top + 0.5; if (!G.summon(id)) { sum[id].n--; continue; } const v = G.current; Object.assign(v, { x, z, y: top + 0.6, speed: 0, vx: 0, vz: 0, vy: 0, grounded: false }); s.run(3);
    if (G.current !== v) continue; if (v.y > top - 1.5) sum[id].on++; else sum[id].down++;
    const at = `${id} at ${x.toFixed(2)}, ${z.toFixed(2)} from ${top.toFixed(1)}, ends ${[v.x, v.y, v.z, v.yaw].map((e) => e.toFixed(2)).join(', ')}`, m = budge(s); if (m === null) bad.push(`${at}: does not move`); s.run(1.5); if (G.riding && !G.leave()) { s.run(0.4); if (!G.leave()) bad.push(`${at}: ${s.said.at(-1)}`); else { sum[id].twice = (sum[id].twice ?? 0) + 1; s.run(0.5); if (C.blocked(P.x, P.z, P.y + 0.3, P.y + 1.6)) bad.push(`${at}: rider in a wall`); } }
  }
}
console.log(JSON.stringify(sum), bad.length, 'odd', bad.slice(0, 8).join(' | ')); process.exit(0);
