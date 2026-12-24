import { boot } from '@/tests/sim/boot.mjs';
import { scout } from '@/src/player/climb';
const s = await boot({ settings: { life: 0 } }), W = s.world, P = s.player;
await s.put(1185, -1290, 0.4); s.run(0.3);
const x = P.x, z = P.z, y = P.y, a0 = 0.4, f = (a, b) => [x - Math.sin(a0) * a + Math.cos(a0) * b, z - Math.cos(a0) * a - Math.sin(a0) * b];
console.log('start', x, y, z, W.floor(x, z, 99), W.collision.near(x, z, 5).length);
for (const [h, d] of [[1, 0.1], [0.9, 3], [2.2, 3], [2.2, 0.1], [2.8, 3], [3.2, 3]]) {
  const c = [f(3, -2), f(3, 2), f(3 + d, 2), f(3 + d, -2)], X = c.map((q) => q[0]), Z = c.map((q) => q[1]), w = { minX: Math.min(...X), maxX: Math.max(...X), minZ: Math.min(...Z), maxZ: Math.max(...Z), z0: y - 1, z1: y + h, rings: [new Float32Array(c.flat())], style: -1 };
  W.collision.add({ prisms: [w], segs: [], posts: [] });
  P.climb = null; P.x = x; P.z = z; P.y = y; P.yaw = a0; s.input.set('KeyW', true); s.run(1.2); console.log(h, d, 'at', P.x.toFixed(2), P.z.toFixed(2), 'ahead', P.ahead, scout(W, P.x, P.y, P.z, -Math.sin(a0), -Math.cos(a0), 0.4)?.kind);
  s.input.set('Space', true); let k = 0; while (!P.climb && k++ < 60) s.frame(); s.input.set('Space', false); console.log('   climb', P.climb?.kind, P.climb?.time.toFixed(2), 'after frames', k); s.run(1.4); console.log('   ends', P.y - y, P.grounded);
  s.input.set('KeyW', false); W.collision.remove({ prisms: [w], segs: [], posts: [] }); s.run(0.3);
}
process.exit(0);
