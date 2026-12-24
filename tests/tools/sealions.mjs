// Film strips of the sea lions of "Party of seventeen", a few seconds a page and without a browser.
//   node tests/tools/sealions.mjs out.png [who:]what ...     who: m, bull, pup, wet
//   =stand,nose+left,lie   postures side by side (+left, +up, +bark)     go@1.6   one stride     start   setting off     turn     bark     swim@1.4
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/sealions`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { sealions: `${root}/tests/sim/sealions-strip.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/sealions.mjs`, ...process.argv.slice(2)], { stdio: 'inherit' }).status ?? 1);
