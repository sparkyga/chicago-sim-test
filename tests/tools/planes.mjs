// Two surfaces in one plane, over the whole map and without a browser: what flickers from close by, as far as one can get to see it at all. tests/tools/flicker.cjs says what one sees from a street.
//   node tests/tools/planes.mjs [--parts 4] [--gap 3] [--out planes.json] [--least 0.05] [--sites 60] [--every 1] [x,z ...]        --gap: millimetres between the two, --least: square metres for the list, x,z: only the tiles there, --every 4: each fourth tile, a minute instead of four
// Prints how many places there are for each pair of materials, with their area, and the largest of each. Left out: everything that moves, leaves, water and what lies far away.
import { spawn } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const o = { parts: 4, gap: 3, out: '', least: 0.05, sites: 0, every: 1 }, at = [], a = process.argv.slice(2); while (a.length) { const v = a.shift(); if (v.startsWith('--')) o[v.slice(2)] = a.shift(); else at.push(v); }
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-planes-${process.pid}`, parts = at.length ? Math.min(at.length, o.parts) : Number(o.parts);
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { planes: `${root}/tests/sim/planes.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, ['--max-old-space-size=3500', `${out}/planes.mjs`, String(p), String(parts), `${out}/part${p}.json`, String(o.gap), at.join(' '), String(o.every)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed'); process.exit(1); }
const once = new Set(), all = Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))).flat().filter((f) => { const k = `${f.pair} ${f.lies} ${Math.round(f.x * 2)} ${Math.round(f.z * 2)} ${Math.round(f.up * 2)}`; return !once.has(k) && once.add(k); }) // what reaches over the edge of a tile is seen from both
  .sort((p, q) => q.area - p.area), by = new Map(); rmSync(out, { recursive: true, force: true });
for (const f of all) { const k = `${f.pair}, ${f.lies}`; if (!by.has(k)) by.set(k, []); by.get(k).push(f); }
console.log(`${all.length} places, ${all.reduce((s, f) => s + f.area, 0).toFixed(0)} m²`);
for (const [k, L] of [...by].sort((p, q) => q[1].length - p[1].length)) console.log(`${String(L.length).padStart(6)}  ${L.reduce((s, f) => s + f.area, 0).toFixed(0).padStart(6)} m²  ${k}:  ${L.filter((f) => f.area >= o.least).slice(0, at.length ? 12 : 3).map((f) => `${f.x.toFixed(1)},${f.z.toFixed(1)} up ${f.up.toFixed(1)} (${f.area.toFixed(2)} m², ${(f.gap * 1000).toFixed(1)} mm)`).join('  ')}`);
// By hand-built place, with the names of the groups: `later` in src/landmarks says which file each one is in.
const sites = new Map(); for (const f of all) for (const n of new Set(f.sites)) if (n) { const q = sites.get(n) ?? [0, 0, f]; q[0]++; q[1] += f.area; sites.set(n, q); }
if (o.sites) for (const [n, q] of [...sites].sort((a, b) => b[1][1] - a[1][1]).slice(0, Number(o.sites))) console.log(`${String(q[0]).padStart(6)}  ${q[1].toFixed(1).padStart(7)} m²  ${n}  worst ${q[2].x.toFixed(1)},${q[2].z.toFixed(1)} up ${q[2].up.toFixed(1)} (${q[2].area.toFixed(1)} m²)`);
if (o.out) writeFileSync(o.out, JSON.stringify(all));
