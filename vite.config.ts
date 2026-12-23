import { defineConfig } from 'vite';

const port = Number(process.env.PORT) || 5173;

export default defineConfig({
  // Reachable from this computer only. `npm run phone` opens it to your own Wi-Fi.
  server: { port, strictPort: true, host: 'localhost', watch: { ignored: ['**/data/raw/**', '**/data/work/**', '**/.worktrees/**', '**/.venv/**'] } },
  preview: { port, host: 'localhost' },
  cacheDir: process.env.VITE_CACHE || 'node_modules/.vite',
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 3000 },
});
