// Film strips of the animals as they were in version 1, for comparing. Its sources are taken from git once, next to this file (not committed).
//   node .v2/tools/animals-before/run.mjs city1 outdir            pigeon, gull, goose, mallard, sparrow, cardinal, squirrel, rabbit, rat, coyote
//   node .v2/tools/animals-before/run.mjs zoo1 outdir [kind ...]  every kind of the zoo, or only some
//   python montage.py out.png width columns strip.png ...         several strips on one page (needs Pillow, which .venv has)
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url)), root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/before`, [what, dir, ...rest] = process.argv.slice(2);
if (!what || !dir) { console.log('usage: see the top of the file'); process.exit(1); }
if (!existsSync(`${here}src`)) execSync(`git -C "${root}" archive 91ce124 src | tar -x -C "${here}"`);
mkdirSync(dir, { recursive: true });
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { [what]: `${here}${what}.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/${what}.mjs`, dir, ...rest], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
