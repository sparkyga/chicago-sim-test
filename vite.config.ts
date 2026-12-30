import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { near, pages } from './tools/near.mjs';
import { tightenAll } from './tools/tight.mjs';
const port = Number(process.env.PORT) || 5173;
/** The book of single buildings says of each what it is and where one can see it. That is for people who read the code: a megabyte nobody has to download. */
const shut: Plugin = { name: 'book', apply: 'build', enforce: 'pre', transform: (code, id) => (/\/src\/world\/book\/[\w-]+\.ts$/.test(id) ? { code: code.replace(/\bwhat: ?('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, "what: ''"), map: null } : null) };
/** Which files of the program belong to which squares of the map. Only the finished game fetches them one by one, everywhere else all of them are there from the start. */
const squares = () => {
  const { table, old } = near();
  if (old.length) console.warn(`These parts have changed since src/landmarks/near.json was written, so they are loaded before the start: ${old.join(', ')}. NEAR=1 node tests/sim/run.mjs near writes it again.`);
  return { __NEAR__: JSON.stringify(table), __PAGES__: JSON.stringify(pages()) };
};
const parts: Plugin = { name: 'parts', config: (_, { command }) => (command === 'build' ? { define: squares() } : undefined) };
/** The map files are packed once more, a quarter smaller. That is for the finished game only: whoever works on the map finds plain files in public/data. */
let to = '';
const tight: Plugin = { name: 'tight', apply: 'build', configResolved: (c) => { to = c.publicDir && !c.build.ssr && c.build.write !== false ? resolve(c.root, c.build.outDir) : ''; }, closeBundle: async () => { if (!to || !existsSync(`${to}/data/c`)) return; const [a, b] = await tightenAll(`${to}/data`); console.log(`map files: ${(a / 1e6).toFixed(1)} MB, now ${(b / 1e6).toFixed(1)}`); } };
export default defineConfig({
  plugins: [shut, parts, tight],
  // Reachable from this computer only. `npm run phone` opens it to your own Wi-Fi.
  server: { port, strictPort: true, host: 'localhost', watch: { ignored: ['**/data/raw/**', '**/data/work/**', '**/.worktrees/**', '**/.venv/**'] } },
  preview: { port, host: 'localhost' },
  cacheDir: process.env.VITE_CACHE || 'node_modules/.vite',
  worker: { format: 'es', plugins: () => [shut] },
  build: { target: 'es2022', chunkSizeWarningLimit: 3000 },
});
