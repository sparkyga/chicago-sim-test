// What the rules make of the houses since 1945, without a browser.
//   node tests/tools/census.mjs                                how many of each kind and time, with a page, made by hand, by rule; `wide` over 13.5 m of front, `big` over 40 m
//   node tests/tools/census.mjs list modern:98-08:20 deck:- …   twenty of them by lot, and all car parks, as views for tour.cjs. `kind:time:how many:from:to`, the last two metres of front; `-` for every kind or time, SEED=7 for others
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/census`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { census: `${root}/tests/sim/census.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/census.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
