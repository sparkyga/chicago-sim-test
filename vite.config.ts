import { defineConfig, type Plugin } from 'vite';
const port = Number(process.env.PORT) || 5173;
/** The book of single buildings says of each what it is and where one can see it. That is for people who read the code: a megabyte nobody has to download. */
const shut: Plugin = { name: 'book', apply: 'build', enforce: 'pre', transform: (code, id) => (/\/src\/world\/book\/[\w-]+\.ts$/.test(id) ? { code: code.replace(/\bwhat: ?('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, "what: ''"), map: null } : null) };
export default defineConfig({
  plugins: [shut],
  // Reachable from this computer only. `npm run phone` opens it to your own Wi-Fi.
  server: { port, strictPort: true, host: 'localhost', watch: { ignored: ['**/data/raw/**', '**/data/work/**', '**/.worktrees/**', '**/.venv/**'] } },
  preview: { port, host: 'localhost' },
  cacheDir: process.env.VITE_CACHE || 'node_modules/.vite',
  worker: { format: 'es', plugins: () => [shut] },
  build: { target: 'es2022', chunkSizeWarningLimit: 3000 },
});
