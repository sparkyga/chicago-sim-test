// One part of the survey that tests/tools/ways.mjs starts: a strip of the map, walked tile by tile.
import { writeFileSync } from 'node:fs';
import { C } from '../../src/world/classes';
import { boot, pause } from './boot.mjs';

const [, , part, parts, file] = process.argv, s = await boot({ radius: 230, settings: { life: 0 } }), { game: G, world: W, player: P } = s, S = G.finder.router.scout, { x0, z0, nx, nz, chunk } = W.man;
for (let i = 0; i < 500 && !G.street.net; i++) await pause(20);
const N = G.street.net, has = new Set(W.man.chunks.map(([i, j]) => j * nx + i));
// Strips with about the same number of tiles.
const each = Array.from({ length: nx }, (_, i) => { let n = 0; for (let j = 0; j < nz; j++) if (has.has(j * nx + i)) n++; return n; }), sum = each.reduce((a, b) => a + b, 0), edge = (p) => { let n = 0, i = 0; while (i < nx && n < (sum * p) / parts - 0.5) n += each[i++]; return i; };
const a = edge(+part), b = +part === +parts - 1 ? nx : edge(+part + 1), tiles = [];
for (let i = Math.max(0, a - 1); i < Math.min(nx, b + 1); i++) { const col = []; for (let j = 0; j < nz; j++) if (has.has(j * nx + i)) col.push([i, j]); tiles.push(...(i % 2 ? col.reverse() : col)); }
let n = 0, told = 0;
const deck = new Set(), under = new Set(); // squares where one stands on a bridge, or below one: the map of the ground shows only what is on top
for (const [i, j] of tiles) {
  const cx = x0 + (i + 0.5) * chunk, cz = z0 + (j + 0.5) * chunk, half = chunk / 2 + 12, near = (k) => Math.abs(S.x(k) - cx) < half && Math.abs(S.z(k) - cz) < half;
  await s.put(cx, cz, 0);
  // Everybody begins at the corners of the sidewalks.
  for (let q = 0; q < N.fx.length; q++) { const x = N.fx[q], z = N.fz[q]; if (Math.abs(x - cx) > chunk / 2 || Math.abs(z - cz) > chunk / 2) continue; const y = W.floor(x, z, W.surface(x, z).y + 0.6).y, p = W.collision.resolve(x, z, y, y + 1.8, 0.34, 0.55); if (!p.hx && !p.hz && W.floor(x, z, y + 0.1).kind !== 'water') S.begin([x, y, z]); }
  S.lookT = 0;
  while (S.work(400, P, false, 1, near)) await pause();
  { let q = 0; for (const [k, [x, y, z]] of S.spots) if (q++ >= told) { if (y > W.surface(x, z).y + 1) deck.add(k); else if (W.ceiling(x, z, y + 1.7) < y + 14) under.add(k); } told = q; }
  if (++n % 40 === 0) console.log(`part ${part}: ${n} of ${tiles.length} tiles, ${S.spots.size} squares`);
}
const { w, h, res } = S, out = new Uint8Array(w * h);
// No route goes over squares that are mostly house. What is known about the passages between houses would only make the file bigger.
const { w: ow, res: ores } = W.man.overview, n3 = Math.round(res / ores), house = (k) => { const i = (k % w) * n3, j = ((k / w) | 0) * n3; let n = 0; for (let v = 0; v < n3; v++) for (let u = 0; u < n3; u++) if (W.overview[(j + v) * ow + i + u] === C.BUILDING) n++; return n > (n3 * n3) / 2 + 1 && !deck.has(k) && !under.has(k); }, H = Uint8Array.from(out, (_, k) => (house(k) ? 1 : 0));
for (let k = 0; k < out.length; k++) if (!H[k]) [1, 1 + w, w, w - 1].forEach((d, e) => { if (S.bits[k] & (16 << e) && !H[k + d]) out[k] |= 16 << e; });
for (const k of S.spots.keys()) if (!H[k]) out[k] |= 1 | (deck.has(k) ? 2 : 0) | (under.has(k) ? 4 : 0);
writeFileSync(file, out);
const at = (i) => Math.round((i * chunk) / res);
writeFileSync(`${file}.json`, JSON.stringify({ w, h, res, i0: at(a), i1: b === nx ? w : at(b) }));
process.exit(0);
