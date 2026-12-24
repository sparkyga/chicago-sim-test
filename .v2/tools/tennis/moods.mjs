// Films a rally on a fixed court, without the game: every cell shows the same piece of the court, so feet that slide are seen to slide.
//   node .v2/tools/tennis/moods.mjs out.png [--who near|far] [--from 3] [--n 24] [--dt 0.08] [--cols 6] [--seed 1] [--mode hit|points|both] [--s 0.4] [--as ordinary] [--view behind|side|quarter] [--when kind:back] [--clay] [--pickle] [--soft 0.5]
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, ''), out = `${process.env.SIM_OUT ?? '/tmp/v2out/sim'}/tmoods-${process.pid}`;
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { moods: `${root}/.v2/tools/tennis/moods.run.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
const r = spawnSync(process.execPath, [`${out}/moods.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } });
spawnSync('rm', ['-r', out]); process.exit(r.status ?? 1);
