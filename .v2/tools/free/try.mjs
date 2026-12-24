// One spot under the glass: ground along a line, and what a climber finds there.   try.mjs X Z YAW [Y]
import { boot } from '@/tests/sim/boot.mjs';
import { scout } from '@/src/player/climb';
const [x, z, yaw, y = -1.3] = process.argv.slice(2).map(Number), s = await boot({ radius: 200 }), W = s.world, P = s.player, dx = -Math.sin(yaw), dz = -Math.cos(yaw);
await s.put(x, z, yaw); P.y = y;
for (let t = 0; t < 5; t += 0.25) { const u = x + dx * t, v = z + dz * t, q = W.surface(u, v), f = W.floor(u, v, 1e4), h = W.collision.resolve(u, v, 0.6, 2.4, 0.34, 0); console.log(t.toFixed(2), q.cls, q.y.toFixed(2), f.kind, f.y.toFixed(2), h.hx || h.hz ? 'wall' : ''); }
s.input.set('KeyW', true); P.yaw = yaw;
for (let i = 0; i < 40; i++) { s.run(0.15); console.log(P.x.toFixed(2), P.y.toFixed(2), P.z.toFixed(2), P.swimming ? 'swim' : P.grounded ? 'on foot' : '-', P.climb ? `${P.climb.kind} ${P.climb.t.toFixed(2)}` : '', P.held.toFixed(2)); }
console.log(scout(W, P.x, P.y, P.z, dx, dz, 0.4, 4, true));
process.exit(0);
