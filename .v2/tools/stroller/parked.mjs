import { boot, pause } from '/tests/sim/boot.mjs';
import { C } from '/src/world/classes.ts';
import { writeFileSync } from 'node:fs';
const [part, parts] = [+process.argv[2], +process.argv[3]], name = Object.fromEntries(Object.entries(C).map(([a, b]) => [b, a]));
const s = await boot({ settings: { life: 0 }, radius: 100 }), W = s.world, seen = new Set(), R = [], S = W.man.chunk; let n = 0, k = 0;
for (let i = 0; i < W.man.nx; i++) for (let j = 0; j < W.man.nz; j++) { const x = W.man.x0 + (i + .5) * S, z = W.man.z0 + (j + .5) * S; if (k++ % parts !== part) continue; if (!W.within(x, z, 250)) continue;
  const c = W.clampToPlay(x, z); s.player.x = c[0]; s.player.z = c[1]; for (let q = 0; q < 20000 && !W.isReady(c[0], c[1], 100); q++) { W.update(c[0], c[1]); await pause(); }
  for (const [key, l] of W.cars.lots) { const id = key; if (seen.has(id)) continue; seen.add(id); for (let q = 0; q < l.n; q++) { n++; const o = q * 16, m = l.m, X = m[o + 12] + l.x, Z = m[o + 14] + l.z, Y = m[o + 13], tilt = Math.acos(Math.min(1, m[o + 5] / Math.hypot(m[o + 4], m[o + 5], m[o + 6]))) * 57.3;
    const ax = m[o], az = m[o + 2], len = Math.hypot(ax, az), f = (u, v) => [X + (ax * u - az * v) / len, Z + (az * u + ax * v) / len], P = [[0, 0], [1.6, .7], [1.6, -.7], [-1.6, .7], [-1.6, -.7]].map(([u, v]) => f(u, v)), cl = P.map(([x, z]) => W.surface(x, z).cls), gap = Math.max(...P.map(([x, z]) => Math.abs(W.surface(x, z).y - Y)));
    const why = []; if (tilt > 9) why.push('tilt' + tilt.toFixed(0)); if (gap > 0.35) why.push('gap' + gap.toFixed(1)); const odd = cl.filter((c) => ![1, 2, 3, 4, 5, 30, 31, 32, 38].includes(c)); if (odd.length > 1) why.push('on ' + name[odd[0]]); const b = P.filter(([x, z]) => { const h = W.collision.near(x, z, .1).filter((p) => x > p.minX && x < p.maxX && z > p.minZ && z < p.maxZ && p.z0 < Y + 1 && p.z1 > Y + 2.6); return h.length; }); void b;
    if (why.length) R.push([+X.toFixed(1), +Z.toFixed(1), why.join(' ')]); } } }
writeFileSync(`/tmp/v2out/parked${part}.json`, JSON.stringify(R)); console.log(part, 'cars', n, 'odd', R.length); process.exit(0);
