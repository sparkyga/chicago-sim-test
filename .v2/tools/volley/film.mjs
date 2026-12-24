// A rally as a sheet of small pictures from the side, without the game around it, and how far standing feet slide.
//   node .v2/tools/volley/film.mjs out.png [--from 3] [--step 0.12] [--n 24] [--cols 4] [--seed 5] [--who good] [--foe 0.4] [--size 480x230] [--eye side|behind|close] [--man 0]
// --until hit|set|pass|block|dig|serve moves the beginning to just before the next one of those (by anybody, or by --man).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, ''), out = `${process.env.SIM_OUT ?? '/tmp/v2out/sim'}/film`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { film: `${root}/.v2/tools/volley/film-main.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/film.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
