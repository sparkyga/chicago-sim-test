// What a view costs, without a browser: triangles and draw calls in view (shadows come on top), a second or two per view.
//   node tests/tools/cost.mjs [--by] [--near 560] view [view ...]
// Views as in shot.cjs: free:x,z,up,yaw,pitch   cam:x,y,z,yaw,pitch.  --by lists the materials, --near is the detail radius (320 is a phone).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/cost`;
if (process.argv.length < 3) { console.log('usage: node tests/tools/cost.mjs [--by] [--near 560] view ...'); process.exit(1); }
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { cost: `${root}/tests/sim/cost.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/cost.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
