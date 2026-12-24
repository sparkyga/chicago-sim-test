import { boot } from '@/tests/sim/boot.mjs';
import { C } from '@/src/world/classes';
import { readFileSync } from 'node:fs';
// heights of walls over river/pond/lake banks: histogram using full map from chunks
const s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world; W.radius = 700;
const H = {}, spots = {};
const seen = new Set();
for (const [cx, cz] of [[-1500, -250], [-900, 500], [-600, 1200], [-400, 1900], [-2600, -1400], [-2700,-2400],[1500, 300], [1100, -900], [2200, 1200], [1700,-900],[2300,2000],[600,-3300]]) {
  s.game.settled = false; s.player.x = cx; s.player.z = cz; for (let i = 0; i < 4000 && !W.isReady(cx, cz, 600); i++) { s.frame(); await new Promise((r) => setImmediate(r)); }
  for (let z = cz - 600; z < cz + 600; z += 1.5) for (let x = cx - 600; x < cx + 600; x += 1.5) { const k = `${Math.round(x)},${Math.round(z)}`; if (seen.has(k)) continue; const a = W.surface(x, z); if (!a.water) continue; for (const [u, v] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) { const b = W.surface(x + u, z + v); if (b.water) continue; seen.add(k); const h = Math.max(b.y, W.surface(x + 2 * u, z + 2 * v).y) - a.y, n = a.cls === C.RIVER ? 'river' : a.cls === C.POND ? 'pond' : 'lake', q = Math.min(9, Math.floor(h * 2) / 2); (H[n] ??= {})[q] = (H[n][q] ?? 0) + 1; if (h > 2.6) (spots[n] ??= []).push([x.toFixed(0), z.toFixed(0), h.toFixed(1)]); break; } }
}
for (const n in H) { console.log(n, Object.entries(H[n]).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}:${v}`).join(' ')); const S = spots[n] ?? []; console.log('  high:', S.length, S.filter((_, i) => i % Math.ceil(S.length / 14) === 0).map((q) => q.join('/')).join('  ')); }
process.exit(0);
