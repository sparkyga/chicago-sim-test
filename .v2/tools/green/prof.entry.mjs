// Time to build single blocks in Node, step by step. Started by prof.sh.
import { readFileSync } from 'node:fs';
import { parsePack } from '../../../src/world/format';
import { HeightGrid, Laid, buildGround } from '../../../src/world/build/ground';
import { buildFacades } from '../../../src/world/build/facades';
import { buildProps } from '../../../src/world/build/props';
import { buildCars, buildTrees } from '../../../src/world/build/plants';
import { buildDecks } from '../../../src/world/decks';
import { buildCover } from '../../../src/world/build/cover';
import { buildDrift } from '../../../src/world/build/drift';
import { buildYards, greensOf } from '../../../src/world/build/yards';
import { buildSprigs } from '../../../src/world/build/sprigs';
import { withHouses } from '../../../src/world/build/plan';
import { gunzipSync } from 'node:zlib';
const D = `${process.cwd()}/public/data`, open = (f) => { let b = readFileSync(`${D}/${f}`); if (b[0] === 0x1f) b = gunzipSync(b); return parsePack(new Uint8Array(b).buffer, f); };
const man = JSON.parse(readFileSync(`${D}/manifest.json`)), green = open('green.bin').a, S = man.chunk;
const run = (i, j) => {
  const T = {}, time = (n, f) => { const t = performance.now(), r = f(); T[n] = (T[n] ?? 0) + performance.now() - t; return r; };
  const p = open(`c/${i}_${j}.bin`), a = p.a, x0 = man.x0 + i * S, z0 = man.z0 + j * S, H = new HeightGrid(a.hgt), posts = [], steps = [];
  const ground = time('ground', () => buildGround(p, S)); if (a.bstyle) time('facades', () => buildFacades(p)); time('props', () => buildProps(p, S, H, posts, steps));
  const trees = time('trees', () => buildTrees(p, S, H, posts, steps)); time('cars', () => buildCars(p, S, H)); time('decks', () => buildDecks(p, S));
  if (!a.cls) return [T, 0, 0, 0];
  const plan = time('plan', () => withHouses(p, S)); const laid = time('laid', () => new Laid(ground, a.gi?.length ?? 0, H)), G = time('greens', () => greensOf(green.a ?? green, S, x0, z0)), yards = time('yards', () => buildYards(p, plan, S, laid, trees, posts, steps, [], G, x0, z0));
  const cover = time('cover', () => buildCover(plan, trees, S, yards.beds)); const drift = time('drift', () => buildDrift(p, S, H, ground, yards.walks)); const sprigs = time('sprigs', () => buildSprigs(p, plan, S, laid, cover, yards.walks, [], G, yards.sown, x0, z0));
  if (process.env.PARTS && yards.geo) { const c = {}, P = yards.geo.parts; for (let q = 0; q < P.length; q += 6) { const k = P[q + 2]; c[k] = (c[k] ?? 0) + (P[q + 5] - P[q + 4]) / 3; } console.log('triangles by part', JSON.stringify(c)); }
  return [T, yards.geo ? yards.geo.pos.length / 3 : 0, sprigs ? sprigs.pos.length / 3 : 0, drift ? drift.pos.length / 3 : 0, yards.geo ? yards.geo.idx.length / 3 : 0];
};
const at = (x, z) => [Math.floor((x - man.x0) / S), Math.floor((z - man.z0) / S)], list = process.argv.slice(2).map((q) => at(...q.split(',').map(Number)));
run(...list[0]); // warm up
const sum = {}; let nv = 0, ns = 0, nd = 0, nt = 0;
for (const [i, j] of list) { const [T, v, s, d, t] = run(i, j); nv += v; ns += s; nd += d; nt += t ?? 0; for (const k in T) sum[k] = (sum[k] ?? 0) + T[k]; const all = Object.values(T).reduce((q, v) => q + v, 0); if (list.length < 9) console.log(i, j, all.toFixed(0), 'ms', Object.entries(T).filter(([, v]) => v > 4).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' ')); }
console.log(list.length, 'chunks, mean ms:', Object.entries(sum).map(([k, v]) => `${k} ${(v / list.length).toFixed(1)}`).join(' '), `| yard vertices ${Math.round(nv / list.length)}, triangles ${Math.round(nt / list.length)}, small plants ${Math.round(ns / list.length)}, snow vertices ${Math.round(nd / list.length)}`);
