// Railings on the ordinary houses that hang in the air: without a floor under them or without a rail on top. Goes over the whole map in a minute or two on four cores.
//   node tests/tools/rails.mjs [--out rails.json] [--parts 4] [--near x,z,r] [--max 12]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-rails`, parts = Number(arg('parts', 4)), max = Number(arg('max', 12));
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { rails: `${root}/tests/sim/rails.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/rails.mjs`, String(p), String(parts), `${out}/part${p}.json`, arg('near', '')], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed'); process.exit(1); }
const all = Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))), bad = all.flatMap((q) => q.bad), by = new Map();
for (const q of bad) (by.get(q.what) ?? by.set(q.what, []).get(q.what)).push(q);
if (arg('out')) writeFileSync(arg('out'), JSON.stringify(bad));
console.log(`${all.reduce((n, q) => n + q.count, 0)} pieces of railing`);
for (const [k, l] of by) { const h = new Map(); for (const q of l) (h.get(q.id) ?? h.set(q.id, []).get(q.id)).push(q); console.log(`${String(l.length).padStart(6)}  ${k}, on ${h.size} houses`); for (const [, m] of [...h].sort((p, q) => q[1].length - p[1].length).slice(0, max)) console.log(`        ${m[0].x},${m[0].z} ${m[0].y} m up, ${m.length} pieces, ${m[0].l} m long, ${m[0].year}, style ${m[0].style}${m[0].page ? ', with a page' : ''}`); }
