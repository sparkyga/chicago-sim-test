// Quick pictures of shapes without a browser: about a second each and little memory. Flat colours, no textures, weather or windows.
//   node tests/tools/sketch.mjs out.png [options] view [view ...]
// Views as in shot.cjs: free:x,z,up,yaw,pitch   cam:x,y,z,yaw,pitch   look:x,y,z,tx,ty,tz   me:x,z,yaw,pitch   js:code (gets `s` from tests/sim/boot.mjs)
// Options: --holes (single-sided faces seen from behind in magenta: there one looks through a wall)  --cols N  --size WxH  --near metres
//   --fov N  --time ISO date  --xp N  --door  --player  --life 0..2  --wait seconds  --pre "js run once first"
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, ''), out = `${process.env.SIM_OUT ?? `${root}/node_modules/.cache/sim`}/sketch`;
if (process.argv.length < 4) { console.log('usage: node tests/tools/sketch.mjs out.png [options] view ...  (see the top of the file)'); process.exit(1); }
await build({ root, configFile: false, logLevel: 'error', publicDir: false, ssr: { noExternal: true }, build: { ssr: true, outDir: out, emptyOutDir: false, minify: false, target: 'es2023', rollupOptions: { input: { sketch: `${root}/tests/sim/sketch.mjs` }, output: { entryFileNames: '[name].mjs' } } } });
process.exit(spawnSync(process.execPath, [`${out}/sketch.mjs`, ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, SIM_ROOT: root } }).status ?? 1);
