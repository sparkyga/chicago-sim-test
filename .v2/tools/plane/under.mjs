// A map in letters of what a low-flying plane meets at a height: # wall or pier, = deck overhead lower than 9 m (its air in metres when a digit), ~ land above 1 m, . free water.
//   node .v2/tools/plane/run.mjs .v2/tools/plane/under.mjs name x z half cell [low high]
import { boot } from '@/tests/sim/boot.mjs';
const [, X, Z, H, C, lo = 1.4, hi = 4.6] = process.argv.slice(2).map(Number), s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world; await s.put(X, Z);
for (let z = Z - H; z <= Z + H; z += C) { let r = `${z.toFixed(0).padStart(6)} `; for (let x = X - H * 1.5; x <= X + H * 1.5; x += C / 1.0) { const g = W.surface(x, z), q = W.collision.resolve(x, z, lo, hi, 0.6, 0), top = W.ceiling(x, z, Math.max(g.y, 0) + 0.8); r += q.hx || q.hz ? '#' : !g.water && g.y > 1 ? '~' : top < 9 ? String(Math.min(9, Math.floor(top))) : '.'; } console.log(r); }
console.log(`x from ${X - H * 1.5} to ${X + H * 1.5}, step ${C}`); process.exit(0);
