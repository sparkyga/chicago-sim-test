// The full sweep: does everybody get back to the streets, from every place of the map one can stand or swim at? About ten minutes on four cores.
//   node tests/tools/sweep.mjs OUT [--phases scan,flood,try,gaps,sum,walk] [--parts 4] [--root DIR] [--walk 300] [--seed 1]
// `scan` finds every level to stand on in half-metre cells, `flood` which of them lead to the streets by moves that surely work, `try` sends the real player to all others,
// `gaps` does the same for what lies between the middles of the cells, such as a gap between two houses that is hardly wider than a person,
// `sum` lists the places nobody gets out of and draws them on a map (OUT.json, OUT.png), `walk` lets that many real players per part walk home from places said to be fine.
// `ladders` finds a wall for a ladder in every place without a way out and lets the player climb it, `keep` writes them to public/data/ladders.bin, with --add to those
// that are there and --drop x,z,r+x,z,r without those around these points. After a change to the buildings of the map or to hand-built places run  --phases scan,flood,try,gaps,sum,ladders,keep --add  and then the sweep once more: it has to end with 0 places.
// `boats` and `boatsum`: every boat is called at so many spots (--per 2) along every shore, rammed into something, left, boarded and driven away again; --box x0,z0,x1,z1 for a part of the map.
// `drive` and `drivesum`: land vehicles and aircraft at so many random places per part (--spots 100), driven into whatever is there, left, taken again and driven away. --boats a+b picks vehicles for both.
// --time 2027-01-20T12:00:00-06:00 runs it on another day, such as one with ice on the harbor and North Pond.
// --shift 0.25,0.25 moves the grid by a quarter of a metre: that finds the gaps between houses that are hardly wider than a person and lie between two rows of cells. The proof takes a run without and one with it.
// --root runs it on another copy of the game, such as an older version, for before and after.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const here = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args.splice(i, 2)[1]; };
const root = resolve(opt('root', here)), parts = Number(opt('parts', Math.max(1, Math.min(4, availableParallelism())))), phases = opt('phases', 'scan,flood,try,gaps,sum,walk').split(','), walk = opt('walk', '300'), add = args.includes('--add') && args.splice(args.indexOf('--add'), 1).length > 0, seed = opt('seed', String(Date.now() % 100000)), per = opt('per', '2'), spots = opt('spots', '100'), boats = opt('boats', ''), box = opt('box', ''), day = opt('time', ''), drop = opt('drop', ''), shift = opt('shift', '0,0'), file = resolve(args[0] ?? 'sweep'), out = `${process.env.SIM_OUT ?? `${here}/node_modules/.cache/sim`}-sweep${root === here ? '' : '-other'}`; // never the place for the results
process.env.SWEEP_SHIFT = shift;
mkdirSync(dirname(file), { recursive: true });
/** The game itself comes from the other copy, the test code from here. */
const swap = { name: 'swap', enforce: 'pre', async resolveId(id, from, o) { if (root === here) return null; const r = await this.resolve(id, from, { ...o, skipSelf: true }); return r?.id.startsWith(`${here}/src/`) ? r.id.replace(here, root) : null; } };
await build({ root: here, configFile: false, logLevel: 'error', publicDir: false, plugins: [swap], ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { sweep: `${here}/tests/sim/sweep.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
let lot = 0, from = 0; // parts that are done sooner take more
const run = (phase, part) => new Promise((ok, no) => { const p = spawn(process.execPath, ['--max-old-space-size=9000', `${out}/sweep.mjs`, phase, file, part, parts, ...(phase === 'walk' ? [walk, seed] : phase === 'boats' ? [per, seed, boats, box] : phase === 'drive' ? [spots, seed, boats] : phase === 'keep' ? [add ? 'add' : '', drop] : [])], { stdio: ['inherit', 'inherit', 'inherit', 'ipc'], env: { ...process.env, SIM_ROOT: root, SIM_TIME: day } }); p.on('message', () => { if (lot && lot % 100 === 0) console.log(`  ${phase}: ${lot} lots, ${((Date.now() - from) / 1000).toFixed(0)} s`); p.send(lot++); }); p.on('close', (c) => (c ? no(new Error(`${phase} ${part} ended with ${c}`)) : ok())); });
for (const p of phases) { const t = (from = Date.now()); lot = 0; if (['walk', 'boats', 'drive'].includes(p)) console.log(`${p}: seed ${seed}`); if (['flood', 'sum', 'keep', 'boatsum', 'drivesum'].includes(p)) await run(p, 0); else await Promise.all(Array.from({ length: parts }, (_, i) => run(p, i))); console.log(`${p} took ${((Date.now() - t) / 1000).toFixed(0)} s`); }
