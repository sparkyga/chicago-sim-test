// Runs a scratch script inside the headless game:   node tests/tools/making/go.mjs /tmp/x.mjs [args]     It may import from '/src/…' and '/tests/sim/boot.mjs'.
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../../node_modules/vite/dist/node/index.js';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, ''), out = `/tmp/making/go-${process.pid}`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, resolve: { alias: [{ find: /^\/(src|tests)\//, replacement: `${root}/$1/` }, { find: /^three$/, replacement: `${root}/node_modules/three` }] }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { x: resolve(process.argv[2]) }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/x.mjs`, ...process.argv.slice(3)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
