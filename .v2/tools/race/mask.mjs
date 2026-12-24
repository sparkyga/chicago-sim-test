// Where a vehicle can float, with the real walls, docks, bridges and moored boats:   node .v2/tools/race/go.mjs .v2/tools/race/mask.mjs out.json boat x0 z0 x1 z1 step [date]
import { writeFileSync } from 'node:fs';
import { boot } from '@/tests/sim/boot.mjs';
import { byId, Vehicle } from '@/src/game/vehicles';
const [out, id, ...n] = process.argv.slice(2), [x0, z0, x1, z1, d] = n.slice(0, 5).map(Number), s = await boot({ settings: { life: 0 }, ...(n[5] ? { time: n[5] } : {}) }), W = s.world, v = new Vehicle(byId(id), W), w = Math.floor((x1 - x0) / d) + 1, h = Math.floor((z1 - z0) / d) + 1, m = new Uint8Array(w * h), T = 200;
for (let tz = z0; tz <= z1; tz += T) for (let tx = x0; tx <= x1; tx += T) {
  await s.put(tx + T / 2, tz + T / 2); s.run(0.05);
  for (let z = tz; z < Math.min(tz + T, z1 + 0.1); z += d) for (let x = tx; x < Math.min(tx + T, x1 + 0.1); x += d) {
    const q = W.surface(x, z); if (!q.water) continue;
    if (!v.afloat(x, z)) { m[Math.round((z - z0) / d) * w + Math.round((x - x0) / d)] = W.slab(x, z, q.y - 1.5, q.y + v.def.h) ? 3 : 2; continue; }
    const p = W.collision.resolve(x, z, q.y - 0.4, q.y + v.def.h, v.def.r, 0.1); m[Math.round((z - z0) / d) * w + Math.round((x - x0) / d)] = p.hx || p.hz ? 4 : 1;
  }
}
writeFileSync(out, JSON.stringify({ x0, z0, d, w, h, m: Buffer.from(m).toString('base64') })); console.log(out, w, h); process.exit(0);
