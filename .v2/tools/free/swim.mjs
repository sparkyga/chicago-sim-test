// How far does a swimmer have to swim to get out? For all water along the banks, by the cells of the sweep: metres to the nearest place on land one surely climbs out onto, ladders and stairs included.
//   swim.mjs PART PARTS
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, PEN, PLAY, REAL, WET } from '@/tests/sim/ways.mjs';
const [part = 0, parts = 1] = process.argv.slice(2).map(Number), s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, [ax, bx, az, bz] = W.span, S = 200, M = 90, tiles = [], hist = [0, 0, 0, 0, 0, 0], far = []; let n = 0;
for (let z = az; z < bz; z += S) for (let x = ax; x < bx; x += S) { let w = 0, d = 0; for (let v = 0; v < S; v += 8) for (let u = 0; u < S; u += 8) if (W.inPlay(x + u, z + v)) W.surface(x + u, z + v).water ? w++ : d++; if (w > 2 && d) tiles.push([x, z]); }
for (const [x, z] of tiles.filter((_, i) => i % parts === part)) {
  await load(s, x + S / 2, z + S / 2, S * 0.72 + M * 0.7); const L = (S + 2 * M) / CELL, F = new Field(Math.floor(x - M), Math.floor(z - M), L, L); F.tile(W, F.x0, F.z0, S + 2 * M); F.done();
  const seeds = []; for (let a = 0; a < F.N; a++) for (const p of F.all(a)) { const g = F.flags(p); if ((g & REAL) && (g & PLAY) && !(g & (WET | PEN)) && F.height(p) > 0.3) { F.mark(p, 1, 0); seeds.push(p); } }
  // The foot of a ladder is a way out too.
  for (const l of s.game.ladders.around(x + S / 2, z + S / 2).length ? [...s.game.ladders.byChunk.values()].flat() : []) { const a = F.cell(l.x + Math.sin(l.yaw) * 0.6, l.z + Math.cos(l.yaw) * 0.6); if (a >= 0) for (const p of F.all(a)) if (F.flags(p) & WET && !F.state(p)) { F.mark(p, 1, 1); seeds.push(p); } }
  F.spread(seeds, 1, 108, 250); // a swimmer gets up some 1.2 m above the water
  for (let j = M / CELL; j < (M + S) / CELL; j++) for (let i = M / CELL; i < (M + S) / CELL; i++) {
    const a = j * F.nx + i; if ((F.bits[a] & (WET | REAL | PLAY | PEN)) !== (WET | REAL | PLAY)) continue; let bank = false; for (const d of [3, -3, 3 * F.nx, -3 * F.nx]) if (!(F.bits[a + d] & WET)) bank = true; if (!bank) continue;
    n++; const m = F.vis[a] === 1 ? F.dist[a] * CELL : 1e3; hist[m <= 2 ? 0 : m <= 10 ? 1 : m <= 25 ? 2 : m <= 40 ? 3 : m <= 60 ? 4 : 5]++; if (m > 40) far.push([F.x(a), F.z(a), m]);
  }
}
far.sort((a, b) => b[2] - a[2]); const top = []; for (const f of far) if (!top.some((t) => Math.hypot(t[0] - f[0], t[1] - f[1]) < 50)) top.push(f);
console.log(JSON.stringify({ part, n, hist, far: top.map((f) => [Math.round(f[0]), Math.round(f[1]), Math.round(f[2])]) })); process.exit(0);
