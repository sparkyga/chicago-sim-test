// What the trunks of the finished game stand in, on the whole map: walks, streets, houses, steps, cars, fences, lamps, signs and what was built by hand; and how far crowns reach into houses.
// Two minutes on four cores; `--every 4` takes only every fourth column of tiles, half a minute. `--check` compares the tiles that both have.
//   node tests/tools/trunks.mjs [--every 6] [--save a.json] [--check a.json] [--say 'walk shut'] [--list]
// `--list` adds the places of trunks in something built by hand, or in a house that reaches over from the next block, to src/world/trunks.json, where the workers read it: they step aside there too. Again after such places have changed, until nothing new comes.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-trunks`, opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }, parts = Number(opt('parts', 4));
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { trunks: `${root}/tests/sim/trunks.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/trunks.mjs`, String(p), String(parts), `${out}/part${p}.json`, opt('every', '1')], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done))));
if (codes.some((c) => c)) { console.log('a part failed'); process.exit(1); }
const R = Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))).flat(), count = (R) => { const n = { trees: R.length, 'with a fault': 0 }; for (const r of R) { if (r[8]) n['with a fault']++; for (const w of r[8].split('+')) if (w) n[w] = (n[w] ?? 0) + 1; for (const d of [0.5, 1.5, 2.5]) if (r[7] > d) n[`crown ${d} m into a house`] = (n[`crown ${d} m into a house`] ?? 0) + 1; } return n; };
const tile = (r) => `${Math.floor((r[0] - man.x0) / man.chunk)}:${Math.floor((r[1] - man.z0) / man.chunk)}`, man = JSON.parse(readFileSync(`${root}/public/data/manifest.json`, 'utf8')), seen = new Set(R.map(tile));
const now = count(R), old = opt('check') ? count(JSON.parse(readFileSync(opt('check'), 'utf8')).filter((r) => seen.has(tile(r)))) : null;
for (const k of [...new Set([...Object.keys(now), ...Object.keys(old ?? {})])].sort((a, b) => (old?.[b] ?? now[b] ?? 0) - (old?.[a] ?? now[a] ?? 0))) console.log(k.padEnd(28), old ? `${String(old[k] ?? 0).padStart(6)} ->` : '', String(now[k] ?? 0).padStart(6));
if (opt('save')) writeFileSync(opt('save'), JSON.stringify(R));
if (process.argv.includes('--list')) { const file = `${root}/src/world/trunks.json`, was = JSON.parse(readFileSync(file, 'utf8')), fresh = R.filter((r) => /made by hand|house/.test(r[8])).map((r) => [Math.round(r[0] * 10) / 10, Math.round(r[1] * 10) / 10]).filter(([x, z]) => !was.some((q) => q[0] === x && q[1] === z)).map(([x, z]) => (was.some((q) => Math.hypot(q[0] - x, q[1] - z) < 2.5) ? [x, z, 1.5] : [x, z])); /* the second time it goes farther */ writeFileSync(file, `[${[...was, ...fresh].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((v) => JSON.stringify(v)).join(',\n')}]\n`); console.log(`trunks.json: ${fresh.length} new, ${was.length + fresh.length} places`); }
if (opt('say')) for (const r of R.filter((r) => r[8].includes(opt('say'))).slice(0, 40)) console.log(JSON.stringify(r));
