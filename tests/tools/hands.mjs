// Where hand-built places have fences, railings and low walls, and the spots where quests, games and places begin: writes pipeline/hands.json, so that pipeline/build_fences.py puts none of the map or by rule in the same place.
// Run it after hand-built places have changed, then build_fences.py again. About three minutes on four cores.
//   node tests/tools/hands.mjs [--parts 4]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-hands`, i = process.argv.indexOf('--parts'), parts = i < 0 ? 4 : Number(process.argv[i + 1]);
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { hands: `${root}/tests/sim/hands.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/hands.mjs`, String(p), String(parts), `${out}/part${p}.json`], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed, nothing written'); process.exit(1); }
const rows = new Map(); // by z, then x: small, and a change shows where it is
for (let p = 0; p < parts; p++) for (const k of JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8')).cells) { const [x, z] = k.split(',').map(Number); if (!rows.has(z)) rows.set(z, new Set()); rows.get(z).add(x); }
const list = [...rows].sort((a, b) => a[0] - b[0]).map(([z, X]) => { const x = [...X].sort((a, b) => a - b), r = []; for (const v of x) if (r.length && r[r.length - 1][1] === v - 1) r[r.length - 1][1] = v; else r.push([v, v]); return `"${z}":"${r.map(([a, b]) => (a === b ? a : `${a}:${b - a}`)).join(' ')}"`; });
const spots = [...new Set(JSON.parse(readFileSync(`${out}/part0.json`, 'utf8')).spots.map(([x, z]) => `${Math.round(x * 10) / 10},${Math.round(z * 10) / 10}`))].sort();
writeFileSync(`${root}/pipeline/hands.json`, `{\n"spots":"${spots.join(' ')}",\n${list.join(',\n')}\n}\n`);
console.log(`hands.json: ${[...rows.values()].reduce((s, r) => s + r.size, 0)} square metres, ${spots.length} spots`);
