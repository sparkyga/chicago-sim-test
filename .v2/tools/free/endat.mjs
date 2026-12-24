// The ground around the end of a dock: height of surface and floor, class, on a small raster.   endat.mjs x z [half]
import { boot } from '@/tests/sim/boot.mjs';
import { C } from '@/src/world/classes';
const NAME = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k])), s = await boot({ radius: 300, settings: { life: 0 } }), W = s.world, [x, z, h = 4] = process.argv.slice(2).map(Number);
await s.put(x, z, 0); s.run(0.5);
for (let v = -h; v <= h; v += 0.5) { let l = `${(z + v).toFixed(1)}  `; for (let u = -h; u <= h; u += 0.5) { const q = W.surface(x + u, z + v), f = W.floor(x + u, z + v, 9), b = W.collision.blocked(x + u, z + v, f.y + 0.3, f.y + 1.6); l += `${q.water ? '~' : ' '}${f.y.toFixed(2)}${f.kind[0]}${b ? '#' : ' '} `; } console.log(l); }
console.log('x from', x - h, 'classes at the middle row:', Array.from({ length: h * 4 + 1 }, (_, i) => NAME[W.classAt(x - h + i * 0.5, z)]).join(' '));
process.exit(0);
