import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_TARGET = process.env.API_TARGET || 'http://localhost:4000';

// Extra hostnames this dev server may answer, set per run: ALLOWED_HOSTS=shop.example.com npm run dev
const allowedHosts = (process.env.ALLOWED_HOSTS || '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 3004,
    strictPort: false,
    ...(allowedHosts.length ? { allowedHosts } : {}),
    proxy: {
      // The browser calls the Express backend through these paths.
      '/products': { target: API_TARGET, changeOrigin: true },
      '/cart': { target: API_TARGET, changeOrigin: true },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 3004,
    ...(allowedHosts.length ? { allowedHosts } : {}),
  },
});
