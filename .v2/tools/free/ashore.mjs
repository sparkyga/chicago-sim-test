// Every dock of both harbors: the real player walks from it ashore, in steps, with where they are.   ashore.mjs [index]
import { boot } from '@/tests/sim/boot.mjs';
import { BELMONT, DIVERSEY } from '../../../src/landmarks/exteriors/harbors';
const s = await boot({ radius: 350, settings: { life: 0 } }), { player: P, world: W, input } = s, D = [...BELMONT, ...DIVERSEY], only = process.argv[2];
for (const [i, [ax, az, bx, bz]] of D.entries()) {
  if (only !== undefined && +only !== i) continue;
  const at = (k) => [ax + (bx - ax) * k, az + (bz - az) * k], [x, z] = at(0.3), L = Math.hypot(bx - ax, bz - az), trail = [];
  await s.put(x, z, Math.atan2(bx - ax, bz - az)); s.run(0.3);
  let n = 0, still = 0, lx = P.x, lz = P.z;
  input.set('KeyW', true); s.run(3 + (0.3 * L + 22) / 3.4, () => { const u = ((P.x - ax) * (bx - ax) + (P.z - az) * (bz - az)) / L; P.yaw = u > 1 ? Math.atan2(P.x - ax, P.z - az) : Math.atan2(bx - ax, bz - az); if (n++ % 30 === 0) { trail.push(`${P.x.toFixed(1)},${P.z.toFixed(1)},${P.y.toFixed(2)}`); if (Math.hypot(P.x - lx, P.z - lz) < 0.3) still++; lx = P.x; lz = P.z; } return P.y > 1.9 && !W.surface(P.x, P.z).water && u < -10; }); input.set('KeyW', false);
  console.log(`${i} (${ax}, ${az}) L ${L.toFixed(0)}: ends at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(2)} ${P.y > 1.9 ? 'ashore' : 'NOT ASHORE'}${still > 1 ? ` still ${still}` : ''}${P.y < 1.9 || only !== undefined ? `\n    ${trail.join(' | ')}` : ''}`);
}
process.exit(0);
