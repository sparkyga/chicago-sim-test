// Film strips of animals, a few seconds a page and without a browser.
//   node tests/tools/creatures.mjs out.png [--n 8] [--w 1400] spec ...
//   zebra:walk@1.1  zebra:gallop@8   going at that many metres a second, one stride in a row
//   zebra:=graze,lie,sleep           postures side by side, at rest
//   lion:>lie   lion:>lie<           lying down in --n moments; and getting up again
//   dog:turn@1.5                     turning on the spot, radians a second
//   pigeon:fly@11  pigeon:start  pigeon:land  mallard:swim@0.5
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/creatures`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { creatures: `${root}/tests/sim/creatures.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/creatures.mjs`, ...process.argv.slice(2)], { stdio: 'inherit' }).status ?? 1);
