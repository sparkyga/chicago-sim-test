// Runs one of the scripts beside this file with the game's own modules, without a browser. From the root of a workspace:
//   node .v2/briefs/w2-lawn/run.mjs .v2/briefs/w2-lawn/bots.mts bags|range|skips|putt        node .v2/briefs/w2-lawn/run.mjs .v2/briefs/w2-lawn/ninth.mts
import { spawnSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { build } from 'vite';
const root = process.cwd(), f = resolve(process.argv[2]), n = basename(f).replace(/\.m?[jt]s$/, ''), out = `${process.env.OUT ?? `${root}/node_modules/.cache`}/w2/${n}`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, resolve: { alias: { '@sim': `${root}/tests/sim`, '@src': `${root}/src` } }, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false, target: 'es2023', rollupOptions: { input: { [n]: f }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/${n}.mjs`, ...process.argv.slice(3)], { env: { ...process.env, SIM_ROOT: root }, stdio: 'inherit' }).status ?? 1);
