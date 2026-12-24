// The playgrounds that stand by a list (landmarks/hoods/playgrounds.ts): on the ground of the map, free of trunks and walls, a deck one gets up to, and a way out.
import { boot, suite } from './boot.mjs';
import { LOTS } from '../../src/landmarks/hoods/playgrounds';

const t = suite('playgrounds'), s = await boot({ radius: 200, settings: { life: 0 } }), { game: g, player: me, world: W } = s, bad = [], part = process.env.PART ? process.env.PART.split('/').map(Number) : [0, 1];
const walk = (x, z, secs) => s.hold('KeyW', secs, () => { me.yaw = Math.atan2(-(x - me.x), -(z - me.z)); return Math.hypot(x - me.x, z - me.z) < 0.35; });
let n = 0, crowded = 0;
for (const [i, [x, z, a, size, w = [12, 18, 25][size - 1], d = [9, 13, 17][size - 1]]] of LOTS.entries()) {
  if (i % part[1] !== part[0]) continue; n++;
  const at = (u, v) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v], h = size === 1 ? 1.2 : 1.5, tx = -w * 0.22, tz = -d * 0.18, over = () => me.y - W.surface(me.x, me.z).y;
  await s.go(...at(tx - 3.6, tz)); await s.put(...at(tx - 3.6, tz)); if (![...g.sites.live.keys()].includes(`ext:pg:${Math.round(x)}:${Math.round(z)}`)) { bad.push(`${i} is not there`); continue; }
  // Somebody else's things on the same patch?
  for (const [id, b] of g.sites.live) if (id.startsWith('ext:') && !id.startsWith('ext:pg:')) for (const q of b.solids?.posts ?? []) { const dx = q.x - x, dz = q.z - z, u = dx * Math.cos(a) - dz * Math.sin(a), v = dx * Math.sin(a) + dz * Math.cos(a); if (Math.abs(u) < w * 0.42 && Math.abs(v) < d * 0.38) { crowded++; bad.push(`${i} at ${x}, ${z}: ${id} stands there too`); break; } }
  walk(...at(tx, tz), 4); const up = over(); if (up < h - 0.45) bad.push(`${i} at ${x}, ${z}: no way up, ${up.toFixed(1)} m`);
  walk(...at(tx - 4, tz), 4); if (over() > 0.4) bad.push(`${i} at ${x}, ${z}: not down again, ${over().toFixed(1)} m`);
}
t.ok(!bad.length, `${n} playgrounds: up the steps and down again${bad.length ? `, except ${bad.join('; ')}` : ''}`);
t.done();
