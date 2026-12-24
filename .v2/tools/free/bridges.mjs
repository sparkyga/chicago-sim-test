// Is the bridge of every dock there, and does the floor along it hang together?   bridges.mjs
import { boot } from '@/tests/sim/boot.mjs';
import { load } from '@/tests/sim/ways.mjs';
import { BELMONT, DIVERSEY } from '@/src/landmarks/exteriors/harbors';
const s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world;
for (const [i, [ax, az, bx, bz]] of [...BELMONT, ...DIVERSEY].entries()) {
  await load(s, ax, az, 150); s.run(0.5);
  const L = Math.hypot(ax - bx, az - bz), ux = (ax - bx) / L, uz = (az - bz) / L, out = []; let last = '', jump = 0, py = null;
  for (let t = 14; t > -12; t -= 0.25) { const x = ax - ux * t, z = az - uz * t, f = W.floor(x, z, 6); if (py !== null) jump = Math.max(jump, Math.abs(f.y - py)); py = f.y; const k = f.kind; if (k !== last) out.push(`${t}:${k} ${f.y.toFixed(2)}`); last = k; }
  console.log(i, ax, az, `largest step ${jump.toFixed(2)}`, out.join('  '));
}
process.exit(0);
