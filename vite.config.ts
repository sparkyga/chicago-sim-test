import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5173, host: 'localhost' },
  preview: { port: 5173, host: 'localhost' },
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
});
