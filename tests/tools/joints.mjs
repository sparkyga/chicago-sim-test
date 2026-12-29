// What hangs on or stands before the houses and meets something it should not: steps, porches, balconies, bays, awnings and flags of the ordinary houses, and everything made by hand, against the walls of
// others, each other, sidewalks and roadways, trunks, poles, street furniture, parked cars and wires. And whether something stands before a door. Goes over the whole map in five minutes on four cores.
//   node tests/tools/joints.mjs [--out joints.json] [--parts 4] [--near x,z,r] [--every 6: only every sixth column of tiles, a minute] [--list "part > thing"] [--max 12]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-joints`, parts = Number(arg('parts', 4)), max = Number(arg('max', 12)), list = arg('list', '');
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { joints: `${root}/tests/sim/joints.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/joints.mjs`, String(p), String(parts), `${out}/part${p}.json`, arg('near', ''), arg('every', '1')], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed'); process.exit(1); }
const all = Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))).flat(), by = new Map();
for (const q of all) { const k = `${q.a} > ${q.b}`; (by.get(k) ?? by.set(k, []).get(k)).push(q); }
if (arg('out')) writeFileSync(arg('out'), JSON.stringify(all));
for (const [k, l] of [...by].sort((a, b) => b[1].length - a[1].length)) console.log(`${String(l.length).padStart(6)}  ${k}${list && k.includes(list) ? l.sort((p, q) => q.n - p.n).slice(0, max).map((q) => `\n        ${q.x},${q.z} ${q.y} m up, ${q.n} spots${q.s ? `, ${q.s}` : ''}`).join('') : `   ${l.sort((p, q) => q.n - p.n).slice(0, 3).map((q) => `${q.x},${q.z}`).join('  ')}`}`);
