// node lab.mjs file.mjs [args]   bundles a scratch script with the game's sources (import '@/...' = src, '@t/...' = tests) and runs it in node.
import { spawnSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
const root = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''), { build } = await import(`${root}/node_modules/vite/dist/node/index.js`);
const f = resolve(process.argv[2]), n = basename(f).replace(/\.\w+$/, ''), out = `/tmp/v2out/lab/${n}`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, resolve: { alias: [{ find: /^@t\//, replacement: `${root}/tests/` }, { find: /^@\//, replacement: `${root}/src/` }, { find: /^three\/addons\//, replacement: `${root}/node_modules/three/examples/jsm/` }, { find: /^three$/, replacement: `${root}/node_modules/three/build/three.module.js` }] }, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { [n]: f }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/${n}.mjs`, ...process.argv.slice(3)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
