// Random places on the sidewalks of random streets, looking down the street, the way somebody walks there.
//   node .v2/tools/houses/walks.mjs out.json [--n 24] [--seed 1] [--where x,z,r] [--turn 0.35] [--list 1]
// Then: tour2 outdir --file out.json --cond bare
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { build } from 'vite';
const root = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), out = `${process.env.OUT ?? '/tmp/v2out'}/types`, a = process.argv.slice(2), to = a.shift(), o = { n: 24, seed: 1, turn: 0.35 };
while (a.length) { const k = a.shift().slice(2); o[k] = a.shift(); }
(await import('node:fs')).mkdirSync(out, { recursive: true });
writeFileSync(`${out}/walks.ts`, `export { parsePack } from '${root}/src/world/format';`);
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: `${out}/js`, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { w: `${out}/walks.ts` }, output: { entryFileNames: '[name].mjs' } } } });
const M = await import(`${out}/js/w.mjs?${Date.now()}`), dir = `${root}/public/data`, man = JSON.parse(readFileSync(`${dir}/manifest.json`)), { names, lines } = JSON.parse(readFileSync(`${dir}/names.json`)).streets;
const packs = new Map(), S = man.chunk;
const cls = (x, z) => {
  const i = Math.floor((x - man.x0) / S), j = Math.floor((z - man.z0) / S), k = `${i}_${j}`;
  if (!packs.has(k)) { let r = null; try { let b = readFileSync(`${dir}/c/${k}.bin`); if (b[0] === 0x1f) b = gunzipSync(b); r = M.parsePack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)).a.cls; } catch { /* no such chunk */ } packs.set(k, r); }
  return packs.get(k)?.[Math.floor((z - man.z0 - j * S) * 2) * 512 + Math.floor((x - man.x0 - i * S) * 2)] ?? 0;
};
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
let s = Number(o.seed) * 6101 + 29; const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647), at = o.where?.split(',').map(Number);
const seg = []; let total = 0;
for (const l of lines) for (let i = 1; i + 3 < l.length; i += 2) { const d = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); if (d > 12) seg.push([(total += d), l[0], l[i], l[i + 1], l[i + 2], l[i + 3], d]); }
const spots = [];
for (let t = 0; t < 20000 && spots.length < Number(o.n); t++) {
  const r = rnd() * total, q = seg[seg.findIndex((e) => e[0] >= r)], f = rnd(), side = rnd() < 0.5 ? 1 : -1, way = rnd() < 0.5 ? 1 : -1, ux = ((q[4] - q[2]) / q[6]) * way, uz = ((q[5] - q[3]) / q[6]) * way, x0 = q[2] + (q[4] - q[2]) * f, z0 = q[3] + (q[5] - q[3]) * f;
  if (!inside(man.play, x0, z0) || at && Math.hypot(x0 - at[0], z0 - at[1]) > at[2]) continue;
  let a0 = 0, a1 = 0; for (let d = 3; d < 18; d += 0.5) { const w = cls(x0 - uz * side * d, z0 + ux * side * d) === 6; if (w && !a0) a0 = d; if (a0 && !w) break; if (w) a1 = d; } // the sidewalk on that side
  if (!a0 || spots.some((p) => Math.hypot(p.look[0] - x0, p.look[2] - z0) < 60)) continue;
  const d = (a0 + a1) / 2, x = x0 - uz * side * d, z = z0 + ux * side * d, w = -side * Number(o.turn), dx = ux * Math.cos(w) - uz * Math.sin(w), dz = uz * Math.cos(w) + ux * Math.sin(w); // turned a little to the other side of the street
  spots.push({ id: `w${spots.length}`, look: [x, 1.7, z, x + dx * 30, 3.4, z + dz * 30].map((v) => Math.round(v * 10) / 10), what: names[q[1]] });
}
writeFileSync(to, JSON.stringify(spots)); console.log(spots.length, 'spots'); if (o.list) for (const q of spots) console.log(q.id, q.what, q.look.slice(0, 3).join(' '));
