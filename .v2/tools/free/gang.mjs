import { boot } from '@/tests/sim/boot.mjs';
import { BELMONT, DIVERSEY } from '@/src/landmarks/exteriors/harbors';
import { C } from '@/src/world/classes';
const NAME = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k])), s = await boot({ radius: 420 }), W = s.world;
for (const [n, D, cx, cz] of [['Belmont', BELMONT, 1010, -2720], ['Diversey', DIVERSEY, 1330, -1120]]) {
  await s.put(cx, cz); s.game.settled = false; for (let i = 0; i < 3000 && !W.isReady(cx, cz, 400); i++) { s.player.x = cx; s.player.z = cz; s.frame(); await new Promise((r) => setImmediate(r)); }
  for (const [ax, az, bx, bz] of D) { const L = Math.hypot(ax - bx, az - bz), ux = (ax - bx) / L, uz = (az - bz) / L, out = []; let last = ''; for (let t = -14; t < 18; t += 0.5) { const x = ax + ux * t, z = az + uz * t, q = W.surface(x, z), f = W.floor(x, z, 1e4), k = `${NAME[q.cls]}${f.kind === 'deck' ? '+deck' : f.kind === 'roof' ? '+roof' : ''}`; if (k !== last) out.push(`${t}:${k} ${q.y.toFixed(2)}${f.kind === 'deck' ? `/${f.y.toFixed(2)}` : ''}`); last = k; } console.log(n, ax, az, out.join('  ')); }
}
process.exit(0);
