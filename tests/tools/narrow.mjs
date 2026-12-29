// Where the sidewalks are less than a metre wide, because something solid stands on them: a stair, a fence, a planter, a wall. A minute or two for a neighborhood on four cores.
//   node tests/tools/narrow.mjs points.json [--parts 4] [--every 3] [--json file]        points.json is a list of [x, z, nx, nz]: a point on the middle of a sidewalk and the direction across it
// `.venv/bin/python .v2/bin/walklines.py oldtown goldcoast > points.json` makes one from the map. Prints x,z  free width within 1.5 m of the line  the same on the paving within 4.5 m (under 1.05: nobody gets past without stepping off it)  what was built by hand near by, what is in the way (in how many of 21 steps across); places closer than 3 m are one. The whole map with --every 3 takes a few minutes.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}-narrow`, i = process.argv.indexOf('--parts'), parts = i < 0 ? 4 : Number(process.argv[i + 1]), opt = (n) => { const j = process.argv.indexOf(`--${n}`); return j < 0 ? null : process.argv[j + 1]; }, list = process.argv[2];
if (!list) { console.log('usage: node tests/tools/narrow.mjs points.json  (see the top of the file)'); process.exit(1); }
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { narrow: `${root}/tests/sim/narrow.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
// In stripes of 200 m, up and down, so that the map is loaded once and not anew for every line. Each part gets a piece of its own.
const every = Number(opt('every') ?? 1), way = JSON.parse(readFileSync(list, 'utf8')).filter((_, k) => k % every === 0).map((p) => { const a = Math.floor(p[0] / 200), b = Math.floor(p[1] / 60); return [a * 1000 + (a & 1 ? -b : b), p]; }).sort((a, b) => a[0] - b[0]).map(([, p]) => p); writeFileSync(`${out}/points.json`, JSON.stringify(way));
const codes = await Promise.all(Array.from({ length: parts }, (_, p) => new Promise((done) => spawn(process.execPath, [`${out}/narrow.mjs`, String(p), String(parts), `${out}/points.json`, `${out}/part${p}.json`], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).on('close', done)))); if (codes.some((c) => c)) process.exit(1);
const all = Array.from({ length: parts }, (_, p) => JSON.parse(readFileSync(`${out}/part${p}.json`, 'utf8'))).flat(), seen = []; for (const b of all.sort((p, q) => p[2] - q[2])) if (!seen.some((s) => Math.hypot(s[0] - b[0], s[1] - b[1]) < 3)) seen.push(b);
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(seen)); for (const [x, z, w, , near, why, wide] of seen) console.log(`${x},${z}  ${w} m  ${wide} m  ${near}  | ${why}`); console.log(`${all.length} narrow points at ${seen.length} places, ${seen.filter((s) => s[6] < 1.05).length} of them with no way round on the paving`);
