// Walks over the whole map, or a box of it, and writes the height fields to disk.
import { writeFileSync } from 'node:fs';
import { boot, pause } from '@/tests/sim/boot.mjs';
import { Field, X0, Z0, X1, Z1 } from './field.mjs';
const [out, bx0 = X0, bz0 = Z0, bx1 = X1, bz1 = Z1] = process.argv.slice(2).map((a, i) => i ? Number(a) : a);
const s = await boot({ radius: 200, settings: { life: 0 } }), { world: W, game, player: P } = s, F = new Field(W), S = 160, t0 = Date.now();
P.x = 1e5; let n = 0;
const xs = [], zs = []; for (let x = Math.floor(bx0 / S) * S; x < bx1; x += S) xs.push(x); for (let z = Math.floor(bz0 / S) * S; z < bz1; z += S) zs.push(z);
for (const [k, z] of zs.entries()) { for (const x of k % 2 ? [...xs].reverse() : xs) {
  const cx = x + S / 2, cz = z + S / 2;
  if (![[0, 0], [S, 0], [0, S], [S, S], [S / 2, S / 2]].some(([a, b]) => W.inPlay(x + a, z + b))) continue;
  P.x = cx; P.z = cz; P.y = 100; game.settled = false; game.landing = null;
  for (let i = 0; i < 6000; i++) { W.update(cx, cz); game.sites.update(0, cx, cz); if (W.isReady(cx, cz, S * 0.72) && game.sites.ready(cx, cz)) break; await pause(); }
  F.tile(x, z, S); n++;
} if (k % 4 === 0) console.log(`row ${k} of ${zs.length}, ${n} tiles, ${((Date.now() - t0) / 1000).toFixed(0)} s, ${(process.memoryUsage().rss / 1e6).toFixed(0)} MB`); }
writeFileSync(`${out}.low`, F.low); writeFileSync(`${out}.top`, F.top); writeFileSync(`${out}.bits`, F.bits);
console.log('done', n, 'tiles', ((Date.now() - t0) / 1000).toFixed(0), 's');
process.exit(0);
