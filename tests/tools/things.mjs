// Which things along the streets stand in something that the finished game has there, above all what was built by hand, or before a door: writes pipeline/street.json, and
// pipeline/build_street.py looks for other places. Run it after build_street.py or after hand-built places have changed, then build_street.py again, until it finds nothing new.
// Two minutes on four cores; with --new only the things that the last run has not found good.
//   node tests/tools/things.mjs [--parts 4] [--fresh] [--new]
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-things`, i = process.argv.indexOf('--parts'), parts = i < 0 ? 4 : Number(process.argv[i + 1]), file = `${root}/pipeline/street.json`, known = `${out}-good.json`, again = process.argv.includes('--new');
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { things: `${root}/tests/sim/things.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/things.mjs`, String(p), String(parts), `${out}/part${p}.json`, again ? known : ''], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed, nothing written'); process.exit(1); }
const was = existsSync(file) && !process.argv.includes('--fresh') ? JSON.parse(readFileSync(file, 'utf8')) : [], R = Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))), fresh = R.flatMap((r) => r.bad), all = [...new Set([...was, ...fresh].map((v) => v.join(',')))].map((v) => v.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
writeFileSync(known, JSON.stringify([...(again && existsSync(known) ? JSON.parse(readFileSync(known, 'utf8')) : []), ...R.flatMap((r) => r.good)]));
writeFileSync(file, `[\n${all.map((v) => JSON.stringify(v)).join(',\n')}\n]\n`);
console.log(`street.json: ${fresh.length} new, ${all.length} spots`);
