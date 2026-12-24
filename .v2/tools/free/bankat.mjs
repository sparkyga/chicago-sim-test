// A swimmer at one bank, step by step.   bankat.mjs x,z ...
import { boot } from '@/tests/sim/boot.mjs';
import { load, Walker } from '@/tests/sim/ways.mjs';
import { scout } from '@/src/player/climb';
const s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P;
for (const p of process.argv.slice(2)) {
  const [x, z] = p.split(',').map(Number); await load(s, x, z, 100); const a = W.surface(x, z); let dir = null;
  for (let i = 0; i < 16; i++) { const u = Math.cos(i * 0.3927), v = Math.sin(i * 0.3927); if (!W.surface(x + u * 2, z + v * 2).water) { dir = [u, v]; break; } }
  if (!dir) { console.log(p, 'no bank'); continue; }
  w.put(x, a.y - 1.3, z); const yaw = Math.atan2(-dir[0], -dir[1]); console.log(`${p} toward ${dir.map((v) => v.toFixed(2))}`);
  for (let i = 0; i < 12; i++) { let c = ''; for (let k = 0; k < 15; k++) { P.yaw = yaw; P.update(1 / 30, w.input); if (P.climb) c = P.climb.kind; } console.log(`   ${((i + 1) / 2).toFixed(1)} s: ${P.x.toFixed(2)}, ${P.z.toFixed(2)}, y ${P.y.toFixed(2)} ${P.swimming ? 'swims' : P.grounded ? 'stands' : 'air'} held ${P.held.toFixed(2)} ${c}`); if (P.grounded && P.y > a.y + 0.1) break; }
  const near = W.collision.near(P.x, P.z, 1.2).map((q) => `prism ${q.style} ${q.z0.toFixed(1)}..${q.z1.toFixed(1)}`), posts = W.collision.posts.near(P.x, P.z, 1.2, []).map((q) => `post r${q.r} ${q.y0.toFixed(1)}..${q.y1.toFixed(1)} at ${(q.x - P.x).toFixed(1)}, ${(q.z - P.z).toFixed(1)}`), segs = W.collision.segs.near(P.x, P.z, 1.2, []).map((q) => `seg ${q.y0.toFixed(1)}..${q.y1.toFixed(1)}`);
  console.log('   around:', [...near, ...posts, ...segs].join('; ') || 'nothing', '| scout', JSON.stringify(scout(W, P.x, P.y, P.z, dir[0], dir[1], 0.9, 2.7 + a.y - P.y, true)?.to));
  const rows = []; for (let j = -2; j <= 2; j += 0.5) { let r = '      '; for (let i = -3; i <= 3; i += 0.5) { const q = W.surface(P.x + i, P.z + j); r += (i || j ? (q.water ? '  ~  ' : q.y.toFixed(1).padStart(4) + ' ') : ' [P] '); } rows.push(r); } console.log(rows.join('\n'));
}
process.exit(0);
