// Lists everything taller than 55 m near the lake: middle x, middle z, top, size in x, size in z, foot. For the tower slalom.
import { boot, pause } from '@/tests/sim/boot.mjs';
const s = await boot({ radius: 150, settings: { life: 0 } }), W = s.world;
// tall prisms along the lakefront, by loading the chunks near the shore one after the other
const out = [];
const seen = new Set();
for (let j = 0; j < 26; j++) for (let i = 14; i < 24; i++) {
  if (!W.man.chunks.some(([a, b]) => a === i && b === j)) continue;
  const x = W.man.x0 + (i + 0.5) * 256, z = W.man.z0 + (j + 0.5) * 256;
  if (!W.inPlay(x, z) && !W.inPlay(x - 128, z)) continue;
  for (let k = 0; k < 4000 && !W.isReady(x, z, 20); k++) { W.update(x, z); await pause(); }
  const c = W.chunkAt(x, z); if (!c) continue;
  for (const p of c.solids.prisms) if (p.z1 > 55 && !seen.has(p)) { seen.add(p); out.push([Math.round((p.minX + p.maxX) / 2), Math.round((p.minZ + p.maxZ) / 2), Math.round(p.z1), Math.round(p.maxX - p.minX), Math.round(p.maxZ - p.minZ), p.z0.toFixed(0)]); }
}
out.sort((a, b) => a[1] - b[1]);
console.log(out.length); console.log(out.map((o) => o.join(' ')).join('\n'));
