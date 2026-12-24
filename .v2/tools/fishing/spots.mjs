// Where one stands well at the water near a point:   node .v2/tools/fishing/go.mjs .v2/tools/fishing/spots.mjs x z [radius]
import { boot } from '@/tests/sim/boot.mjs';
import { brink, reach, stands, street, waterAt } from '@/src/landmarks/fishing/water';
const a = process.argv.slice(2).map(Number), s = await boot({ radius: 200 }), W = s.world, out = [];
for (let i = 0; i + 1 < a.length; i += 2) {
  const [x0, z0] = [a[i], a[i + 1]]; await s.put(x0, z0, 0);
  const l = [];
  for (let r = 0; r < 14; r += 0.5) for (let k = 0; k < 24; k++) {
    const x = x0 + Math.cos(k * 0.2618) * r, z = z0 + Math.sin(k * 0.2618) * r, y = W.surface(x, z).y; if (W.surface(x, z).water && W.floor(x, z, y + 3).kind === 'water') continue;
    const f = W.floor(x, z, s.player.y + 1.2); if (street(W, x, z, f.y)) continue;
    for (let q = 0; q < 16; q++) { const w = q * Math.PI / 8 - Math.PI, u = reach(W, x, f.y, z, w, 20); if (!u || u[1] - u[0] < 12) continue; const b = brink(W, x, f.y, z, w, 2.4); if (b.d > 2.2 || b.d < 0.6) continue; l.push([r, x, f.y, z, w, b.d, b.rail, u, waterAt(W, x - Math.sin(w) * (u[0] + 1), z - Math.cos(w) * (u[0] + 1)), W.surface(x - Math.sin(w) * (u[0] + 1), z - Math.cos(w) * (u[0] + 1)).y]); }
  }
  l.sort((p, q) => p[0] - q[0] || Math.abs(p[5] - 1) - Math.abs(q[5] - 1));
  console.log(`${x0}, ${z0}:`); for (const [r, x, y, z, w, d, rail, u, kind, sea] of l.slice(0, 5)) console.log(`   ${r.toFixed(1)} m off: [${x.toFixed(1)}, ${z.toFixed(1)}, ${w.toFixed(2)}] y ${y.toFixed(2)} over ${sea.toFixed(2)}, ${d.toFixed(1)} m to the ${rail ? 'rail' : 'edge'}, water ${u.map((v) => v.toFixed(1)).join(' to ')} ${kind}`);
}
void stands; process.exit(0);
