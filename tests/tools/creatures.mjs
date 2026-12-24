// Film strips of animals, a few seconds a page and without a browser.
//   node tests/tools/creatures.mjs out.png [--n 8] [--w 1400] spec ...
//   zebra:walk@1.1  zebra:gallop@8   going at that many metres a second, one stride in a row
//   zebra:=graze,lie,sleep           postures side by side, at rest; graze+3 is the same three seconds later, dabble~ is afloat
//   labrador:~scratch@1.2            a posture as it begins and goes on, for so many seconds
//   lion:>lie   lion:>lie<           lying down in --n moments; and getting up again
//   dog:turn@1.5                     turning on the spot, radians a second
//   pigeon:fly@11  pigeon:start  pigeon:land  mallard:swim@0.5  squirrel:climb@2.3  squirrel:cling@3.14
//   lion:!                           its answer to somebody who says hello
//   zebra:*cock=1,neck=0.2           any numbers of a Stance (src/anim/quad.ts)
//   shepherd#0:walk@1.2              one of several looks
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/creatures`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { creatures: `${root}/tests/sim/creatures.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/creatures.mjs`, ...process.argv.slice(2)], { stdio: 'inherit' }).status ?? 1);
